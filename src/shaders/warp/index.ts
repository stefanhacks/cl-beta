import type { ShaderPreset } from "../types";
import fragment from "./warp.frag?raw";
import tutorial from "./tutorial.md?raw";

export const warp: ShaderPreset = {
  id: "warp",
  name: "Warp speed",
  fragment,
  tutorial,
  params: [
    { uniform: "uLanes", label: "Lanes", kind: "slider", default: 120, min: 4, max: 400, step: 1 },
    { uniform: "uSpeed", label: "Speed", kind: "slider", default: 0.5, min: 0, max: 3, step: 0.05 },
    { uniform: "uTrail", label: "Trail", kind: "slider", default: 0.6, min: 0, max: 1, step: 0.01 },
    { uniform: "uScene", label: "Scene", kind: "slider", default: 0.15, min: 0, max: 1, step: 0.01 },
  ],
};
