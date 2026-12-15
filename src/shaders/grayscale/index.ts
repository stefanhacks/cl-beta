import type { ShaderPreset } from "../types";
import fragment from "./grayscale.frag?raw";
import tutorial from "./tutorial.md?raw";

export const grayscale: ShaderPreset = {
  id: "grayscale",
  name: "Grayscale",
  fragment,
  tutorial,
  params: [
    { uniform: "uAmount", label: "Amount", kind: "slider", default: 1, min: 0, max: 1, step: 0.01 },
    { uniform: "uPerceptual", label: "Perceptual weights", kind: "toggle", default: 1 },
  ],
};
