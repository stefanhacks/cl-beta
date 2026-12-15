import type { ShaderPreset } from "../types";
import fragment from "./plasma.frag?raw";
import tutorial from "./tutorial.md?raw";

export const plasma: ShaderPreset = {
  id: "plasma",
  name: "Plasma",
  fragment,
  tutorial,
  params: [
    { uniform: "uScale", label: "Scale", kind: "slider", default: 8, min: 1, max: 30, step: 0.1 },
    { uniform: "uSpeed", label: "Speed", kind: "slider", default: 1, min: 0, max: 5, step: 0.05 },
    { uniform: "uHueShift", label: "Hue shift", kind: "slider", default: 0, min: 0, max: 6.28, step: 0.01 },
    { uniform: "uMix", label: "Mix with scene", kind: "slider", default: 1, min: 0, max: 1, step: 0.01 },
  ],
};
