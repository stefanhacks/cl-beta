import type { ShaderPreset } from "../types";
import fragment from "./sky.frag?raw";
import tutorial from "./tutorial.md?raw";

export const sky: ShaderPreset = {
  id: "sky",
  name: "Sky",
  fragment,
  tutorial,
  params: [
    { uniform: "uCloudSize", label: "Cloud size", kind: "slider",
      default: 70, min: 10, max: 200, step: 1, unit: "px/s" },
    { uniform: "uCloudHeight", label: "Cloud height", kind: "slider", default: 0.3, min: 0, max: 1, step: 0.01 },
    { uniform: "uWind", label: "Wind", kind: "slider", default: 60, min: -300, max: 300, step: 1, unit: "px/s" },
    { uniform: "uSoftness", label: "Softness", kind: "slider",
      default: 1.5, min: 0.5, max: 40, step: 0.5, unit: "px/s" },
  ],
};
