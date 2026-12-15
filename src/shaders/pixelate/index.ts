import type { ShaderPreset } from "../types";
import fragment from "./pixelate.frag?raw";
import tutorial from "./tutorial.md?raw";

export const pixelate: ShaderPreset = {
  id: "pixelate",
  name: "Pixelate",
  fragment,
  tutorial,
  params: [
    { uniform: "uBlockSize", label: "Block size", kind: "slider", default: 10, min: 1, max: 64, step: 1, unit: "px" },
    { uniform: "uShowGrid", label: "Show grid", kind: "toggle", default: 0 },
  ],
};
