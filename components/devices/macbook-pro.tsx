"use client";

import { deviceAssets } from "@/config/device-assets.mjs";
import LoadedModel from "./loaded-model";
import type { ProceduralModelProps } from "./model-types";

export default function MacbookPro({ scale = 1 }: ProceduralModelProps) {
  return <LoadedModel path={deviceAssets["macbook-pro"].model} scale={scale * 8.5} position={[0, -0.02, 0]} />;
}
