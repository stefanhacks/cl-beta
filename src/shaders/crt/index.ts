import type { ShaderPreset } from "../types";
import fragment from "./crt.frag?raw";
import tutorial from "./tutorial.md?raw";

export const crt: ShaderPreset = {
  id: "crt",
  name: "CRT",
  fragment,
  tutorial,
  params: [
    { uniform: "uLineSize", label: "Line size", kind: "slider", default: 3, min: 2, max: 12, step: 0.5, unit: "px" },
    { uniform: "uLineStrength", label: "Line strength", kind: "slider", default: 0.4, min: 0, max: 1, step: 0.01 },
    { uniform: "uVignette", label: "Vignette", kind: "slider", default: 0.7, min: 0, max: 1, step: 0.01 },
    { uniform: "uFlicker", label: "Flicker", kind: "slider", default: 0.03, min: 0, max: 0.3, step: 0.01 },
  ],
};
