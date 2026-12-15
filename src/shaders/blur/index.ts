import type { ShaderPreset } from "../types";
import fragment from "./blur.frag?raw";
import tutorial from "./tutorial.md?raw";

export const blur: ShaderPreset = {
  id: "blur",
  name: "Blur",
  fragment,
  tutorial,
  params: [
    { uniform: "uRadius", label: "Radius", kind: "slider", default: 8, min: 0, max: 40, step: 1, unit: "px" },
    { uniform: "uSamples", label: "Samples per side", kind: "slider", default: 4, min: 1, max: 6, step: 1 },
    { uniform: "uGaussian", label: "Gaussian", kind: "toggle", default: 1 },
  ],
};
