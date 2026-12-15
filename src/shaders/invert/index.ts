import type { ShaderPreset } from "../types";
import fragment from "./invert.frag?raw";
import tutorial from "./tutorial.md?raw";

export const invert: ShaderPreset = {
  id: "invert",
  name: "Invert",
  fragment,
  tutorial,
  params: [
    { uniform: "uAmount", label: "Amount", kind: "slider", default: 1, min: 0, max: 1, step: 0.01 },
    { uniform: "uRed", label: "Red", kind: "toggle", default: 1 },
    { uniform: "uGreen", label: "Green", kind: "toggle", default: 1 },
    { uniform: "uBlue", label: "Blue", kind: "toggle", default: 1 },
  ],
};
