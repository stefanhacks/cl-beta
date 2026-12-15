import type { ShaderPreset } from "../types";
import fragment from "./water.frag?raw";
import tutorial from "./tutorial.md?raw";

export const water: ShaderPreset = {
  id: "water",
  name: "Toon water",
  fragment,
  tutorial,
  params: [
    { uniform: "uCellSize", label: "Cell size", kind: "slider", default: 150, min: 20, max: 300, step: 1, unit: "px" },
    { uniform: "uFoam", label: "Foam", kind: "slider", default: 0.04, min: 0, max: 0.3, step: 0.01 },
    { uniform: "uSpeed", label: "Speed", kind: "slider", default: 1, min: 0, max: 5, step: 0.05 },
    { uniform: "uWobble", label: "Wobble", kind: "slider", default: 0.3, min: 0, max: 0.6, step: 0.01 },
  ],
};
