import type { ShaderPreset } from "../types";
import fragment from "./wave.frag?raw";
import tutorial from "./tutorial.md?raw";

export const wave: ShaderPreset = {
  id: "wave",
  name: "Wave",
  fragment,
  tutorial,
  params: [
    { uniform: "uAmplitude", label: "Amplitude", kind: "slider", default: 12, min: 0, max: 40, step: 1, unit: "px" },
    { uniform: "uWaves", label: "Waves", kind: "slider", default: 3, min: 0, max: 30, step: 0.1 },
    { uniform: "uSpeed", label: "Speed", kind: "slider", default: 3, min: -10, max: 10, step: 0.1 },
  ],
};
