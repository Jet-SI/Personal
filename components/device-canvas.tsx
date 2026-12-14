"use client";

import { Suspense, type ReactNode, useCallback, useEffect, useState, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { Group } from "three";

import type { DeviceModelType } from "@/config/devices";
import type { ProceduralModel } from "./devices/model-types";

const cameraPresets: Record<
  DeviceModelType,
  { position: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  "macbook-pro": { position: [5.9, 5.4, 7.9], target: [0, 0.8, 0], fov: 40 },
  keyboard: { position: [5.6, 5.6, 6.8], target: [0, 0.1, 0], fov: 39 },
  mouse: { position: [4.8, 3.8, 6.1], target: [0, 0.3, 0], fov: 40 },
  phone: { position: [2.8, 3.3, 4.6], target: [0, 0.15, 0], fov: 36 },
};

interface DeviceCanvasProps {
  modelComponent: ProceduralModel;
  modelType: DeviceModelType;
  isActive: boolean;
  interactionElement: HTMLDivElement;
  onRenderModeChange: (mode: "always" | "demand") => void;
}

function DebugSceneError(): ReactNode {
  throw new Error("Forced device scene error for development verification.");
}

function DeviceScene({
  modelComponent: Model,
  isActive,
  isContinuous,
  interactionElement,
  onFirstFrame,
  target,
}: {
  modelComponent: ProceduralModel;
  isActive: boolean;
  isContinuous: boolean;
  interactionElement: HTMLDivElement;
  onFirstFrame: () => void;
  target: [number, number, number];
}) {
  const groupRef = useRef<Group>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const { invalidate } = useThree();

  // This scene only commits after GLTF and textures resolve. Reveal it after
  // the renderer has painted, even with the demand-driven frame loop.
  const firstFrame = useRef<number | null>(null);
  useEffect(() => () => {
    if (firstFrame.current !== null) cancelAnimationFrame(firstFrame.current);
    firstFrame.current = null;
  }, []);

  useFrame(({ clock }, delta) => {
    if (firstFrame.current === null) firstFrame.current = requestAnimationFrame(onFirstFrame);
    const group = groupRef.current;
    if (!group) return;

    const targetScale = isActive ? 1.045 : 1;
    const currentScale = group.scale.x;
    const nextScale = currentScale + (targetScale - currentScale) * Math.min(1, delta * 7);
    group.scale.setScalar(nextScale);

    if (isContinuous && !isInteracting) {
      group.rotation.y = Math.sin(clock.elapsedTime * 0.36) * 0.14;
    }

    if (isContinuous || Math.abs(targetScale - nextScale) > 0.001) {
      invalidate();
    }
  });

  useEffect(() => {
    invalidate();
  }, [invalidate, isActive]);

  if (
    process.env.NODE_ENV !== "production" &&
    new URLSearchParams(window.location.search).get("device-webgl") === "error"
  ) {
    return <DebugSceneError />;
  }

  return (
    <>
      <ambientLight intensity={1.65} />
      <directionalLight position={[4, 7, 5]} intensity={3.2} color="#ffffff" />
      <directionalLight position={[-4, 2, -3]} intensity={1.15} color="#9fd7ff" />
      <group ref={groupRef} position={[0, -0.35, 0]}>
        <Model scale={1} />
      </group>
      <ContactShadows
        position={[0, -1.02, 0]}
        opacity={0.2}
        scale={7}
        blur={2.4}
        far={4.2}
        resolution={128}
        frames={1}
      />
      <OrbitControls
        makeDefault
        domElement={interactionElement}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={1.05}
        maxPolarAngle={1.75}
        target={target}
        onChange={() => invalidate()}
        onStart={() => setIsInteracting(true)}
        onEnd={() => setIsInteracting(false)}
      />
    </>
  );
}

export default function DeviceCanvas({
  modelComponent,
  modelType,
  isActive,
  interactionElement,
  onRenderModeChange,
}: DeviceCanvasProps) {
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [coarsePointer] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [painted, setPainted] = useState(false);
  const handleFirstFrame = useCallback(() => setPainted(true), []);
  const isContinuous = isActive && !reducedMotion && !coarsePointer;

  useEffect(() => {
    if (painted) onRenderModeChange(isContinuous ? "always" : "demand");
  }, [isContinuous, onRenderModeChange, painted]);

  const camera = cameraPresets[modelType];

  return (
    <Canvas
      dpr={coarsePointer ? [1, 1.75] : [1, 1.25]}
      frameloop={isContinuous ? "always" : "demand"}
      camera={{ position: camera.position, fov: camera.fov, near: 0.1, far: 100 }}
      gl={{ antialias: !coarsePointer, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <DeviceScene
          modelComponent={modelComponent}
          isActive={isActive}
          isContinuous={isContinuous}
          interactionElement={interactionElement}
          onFirstFrame={handleFirstFrame}
          target={camera.target}
        />
      </Suspense>
    </Canvas>
  );
}
