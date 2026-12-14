"use client";

import { deviceAssets } from "@/config/device-assets.mjs";
import LoadedModel from "./loaded-model";
import type { ProceduralModelProps } from "./model-types";

export default function Phone({ scale = 1 }: ProceduralModelProps) {
  return (
    <LoadedModel
      path={deviceAssets.phone.model}
      scale={scale * 16}
      position={[0, 0.55, 0]}
      rotation={[0.04, -0.12, -0.06]}
    />
  );
}
