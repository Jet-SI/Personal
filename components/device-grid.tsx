"use client";

import { Component, lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import Image from "next/image";

import { basisPath, deviceAssets } from "@/config/device-assets.mjs";
import { devices, type DeviceItem } from "@/config/devices";
import { getDeviceAnimationMetadata } from "@/lib/device-transition.mjs";
import { getDeviceIdFromObserverTarget } from "@/lib/device-visibility.mjs";

const DeviceRenderer = lazy(() => import("./device-renderer"));
const FIRST_MODEL_TIMEOUT = 3200;

type LoadPhase = "idle" | "first" | "all" | "fallback";
type RenderMode = "loading" | "always" | "demand" | "fallback";

function supportsWebGL() {
  if (
    process.env.NODE_ENV !== "production" &&
    new URLSearchParams(window.location.search).get("device-webgl") === "off"
  ) {
    return false;
  }
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

// Keep the poster and the other tiles mounted if the renderer chunk or a model fails.
class SceneErrorBoundary extends Component<{ children: React.ReactNode; onError: () => void }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface DeviceTileProps {
  device: DeviceItem;
  isActive: boolean;
  isInteractive: boolean;
  isVisible: boolean;
  index: number;
  phase: LoadPhase;
  totalCount: number;
  registerTile: (id: string, node: HTMLDivElement | null) => void;
  onActiveChange: (id: string | null) => void;
  onModelSettled: (ready: boolean) => void;
}

const DeviceTile = memo(function DeviceTile({
  device,
  isActive,
  isInteractive,
  isVisible,
  index,
  phase,
  totalCount,
  registerTile,
  onActiveChange,
  onModelSettled,
}: DeviceTileProps) {
  const [interactionElement, setInteractionElement] = useState<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<RenderMode>("loading");
  const [requested, setRequested] = useState(false);
  const register = useCallback(
    (node: HTMLDivElement | null) => registerTile(device.id, node),
    [device.id, registerTile],
  );
  const pending = mode === "loading";
  const handleRenderModeChange = useCallback(
    (next: Exclude<RenderMode, "loading">) => {
      setMode(next);
      if (pending) onModelSettled(next !== "fallback");
    },
    [onModelSettled, pending],
  );
  useEffect(() => {
    if (!isVisible) {
      setMode("loading");
      setRequested(false);
    }
  }, [isVisible]);

  const renderMode = phase === "fallback" ? "fallback" : mode;
  const ready = renderMode === "always" || renderMode === "demand";
  const loadModel = phase === "all" || (phase === "first" && (index === 0 || requested));
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      onActiveChange(null);
    }
  };
  const transitionMetadata = getDeviceAnimationMetadata(index, totalCount);
  const animationMetadata = {
    "--device-entry-x": `${transitionMetadata.entryX}vw`,
    "--device-entry-y": `${transitionMetadata.entryY}vh`,
    "--device-delay": `${transitionMetadata.delay}ms`,
  } as React.CSSProperties;

  return (
    <div
      className={`g-item item device-item${device.tileVariant === "half" ? " is-wide" : ""}${isActive ? " is-active" : ""}`}
      ref={register}
      data-device-id={device.id}
      data-device-index={index}
      style={animationMetadata}
    >
      <div className="device-entry">
        <div
          aria-label={device.accessibleLabel}
          className="g-item-wrap item-wrap device-tile"
          data-device-visible={isVisible ? "true" : "false"}
          data-device-interactive={isInteractive && ready ? "true" : "false"}
          data-render-mode={isVisible ? renderMode : "lazy"}
          role="img"
          tabIndex={isInteractive ? 0 : -1}
          onBlur={handleBlur}
          onFocus={() => {
            onActiveChange(device.id);
            setRequested(true);
          }}
          onMouseEnter={() => onActiveChange(device.id)}
          onMouseLeave={() => onActiveChange(null)}
        >
          <div className="g-item-content item-content device-item-content">
            {isVisible && (
              <div
                className={`device-model-stage device-model-stage-${device.modelType}`}
                aria-hidden="true"
                data-model-ready={ready}
                data-device-fallback={renderMode === "fallback" || undefined}
              >
                <Image
                  className="device-poster"
                  src={deviceAssets[device.modelType].poster}
                  alt=""
                  fill
                  unoptimized
                  loading="eager"
                  fetchPriority="high"
                  draggable={false}
                />
                {loadModel && interactionElement && (
                  <div className="device-live">
                    <SceneErrorBoundary onError={() => handleRenderModeChange("fallback")}>
                      <Suspense fallback={null}>
                        <DeviceRenderer
                          isActive={isActive && isInteractive && ready}
                          modelType={device.modelType}
                          interactionElement={interactionElement}
                          onRenderModeChange={handleRenderModeChange}
                        />
                      </Suspense>
                    </SceneErrorBoundary>
                  </div>
                )}
                <div
                  ref={setInteractionElement}
                  className={`device-model-hit-area device-model-hit-area-${device.modelType}`}
                  onPointerDown={() => setRequested(true)}
                />
              </div>
            )}
          </div>
        </div>
        <p className="device-tile-label" aria-hidden="true">{device.name}</p>
      </div>
    </div>
  );
});

interface DeviceGridProps {
  isInteractive: boolean;
  isEnabled: boolean;
  isExiting: boolean;
  onModelReady: (ready: boolean) => void;
}

export default function DeviceGrid({ isInteractive, isEnabled, isExiting, onModelReady }: DeviceGridProps) {
  const tileRefs = useRef(new Map<string, HTMLDivElement>());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>({});
  const [phase, setPhase] = useState<LoadPhase>("idle");

  const registerTile = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) tileRefs.current.set(id, node);
    else tileRefs.current.delete(id);
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisibleIds(Object.fromEntries(devices.map((device) => [device.id, true])));
      return;
    }

    // Observe the stationary grid cells so previews can load before the
    // entry animation brings their contents into the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        setVisibleIds((current) => {
          const next = { ...current };
          entries.forEach((entry) => {
            const id = getDeviceIdFromObserverTarget(entry.target as HTMLElement);
            if (id) next[id] = entry.isIntersecting;
          });
          return next;
        });
      },
      { rootMargin: "24px 0px" },
    );

    tileRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const firstVisible = devices.find((device) => visibleIds[device.id]);
  useEffect(() => {
    if (!isEnabled) {
      setPhase("idle");
      setActiveId(null);
      return;
    }
    if (isExiting || !firstVisible) return;
    if (phase === "idle") {
      // Give the browser a chance to start the small posters before WebGL setup.
      const frame = requestAnimationFrame(() => {
        if (!supportsWebGL()) {
          setPhase("fallback");
          return;
        }
        // Match Three's fetch credentials so the loader consumes these requests.
        const options = { as: "fetch", crossOrigin: "anonymous" } as const;
        preload(deviceAssets[firstVisible.modelType].model, options);
        preload(`${basisPath}basis_transcoder.js`, options);
        preload(`${basisPath}basis_transcoder.wasm`, options);
        setPhase(firstVisible === devices[0] ? "first" : "all");
      });
      return () => cancelAnimationFrame(frame);
    } else if (phase === "first" && firstVisible !== devices[0]) {
      setPhase("all");
    }
  }, [firstVisible, isEnabled, isExiting, phase]);

  // A stalled download must not block the rest of the visible grid indefinitely.
  useEffect(() => {
    if (phase !== "first" || isExiting) return;
    const timer = window.setTimeout(() => setPhase("all"), FIRST_MODEL_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [phase, isExiting]);

  const handleModelSettled = useCallback((ready: boolean) => {
    if (isExiting) return;
    if (ready) onModelReady(true);
    setPhase("all");
  }, [isExiting, onModelReady]);

  return (
    <div className="g-grid-wrap device-grid-wrap">
      <div className="g-grid device-grid">
        {devices.map((device, index) => (
          <DeviceTile
            key={device.id}
            device={device}
            isActive={activeId === device.id}
            isInteractive={isInteractive}
            isVisible={isEnabled && (visibleIds[device.id] ?? false)}
            index={index}
            registerTile={registerTile}
            phase={phase}
            totalCount={devices.length}
            onActiveChange={setActiveId}
            onModelSettled={handleModelSettled}
          />
        ))}
      </div>
    </div>
  );
}
