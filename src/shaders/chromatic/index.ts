import type { ShaderPreset } from "../types";
import fragment from "./chromatic.frag?raw";
import tutorial from "./tutorial.md?raw";

export const chromatic: ShaderPreset = {
  id: "chromatic",
  name: "Chromatic aberration",
  fragment,
  tutorial,
  params: [
    { uniform: "uSpread", label: "Spread", kind: "slider", default: 6, min: 0, max: 30, step: 0.5, unit: "px" },
    { uniform: "uRadial", label: "Radial", kind: "toggle", default: 1 },
  ],
};
