"use client";

import { deviceAssets } from "@/config/device-assets.mjs";
import LoadedModel from "./loaded-model";
import type { ProceduralModelProps } from "./model-types";

export default function Keyboard({ scale = 1 }: ProceduralModelProps) {
  return (
    <LoadedModel
      path={deviceAssets.keyboard.model}
      scale={scale * 1.08}
      position={[0, -0.1, 0]}
      rotation={[-0.04, 0.08, 0]}
    />
  );
}
