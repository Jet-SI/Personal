"use client";

import { deviceAssets } from "@/config/device-assets.mjs";
import LoadedModel from "./loaded-model";
import type { ProceduralModelProps } from "./model-types";

export default function Mouse({ scale = 1 }: ProceduralModelProps) {
  return (
    <LoadedModel
      path={deviceAssets.mouse.model}
      scale={scale * 0.82}
      position={[0, 0.03, 0]}
      rotation={[0.02, -0.18, 0.02]}
    />
  );
}
