import type { ShaderPreset } from "../types";
import fragment from "./sky.frag?raw";
import tutorial from "./tutorial.md?raw";

export const sky: ShaderPreset = {
  id: "sky",
  name: "Sunset sky",
  fragment,
  tutorial,
  params: [
    { uniform: "uSpeed", label: "Speed", kind: "slider", default: 0.03, min: 0, max: 0.2, step: 0.005 },
    { uniform: "uTimeOfDay", label: "Time of day", kind: "slider", default: 0.1, min: 0, max: 1, step: 0.01 },
    { uniform: "uSunSize", label: "Sun size", kind: "slider", default: 30, min: 5, max: 120, step: 1, unit: "px" },
  ],
};
