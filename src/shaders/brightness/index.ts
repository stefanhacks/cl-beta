import type { ShaderPreset } from "../types";
import fragment from "./brightness.frag?raw";
import tutorial from "./tutorial.md?raw";

export const brightness: ShaderPreset = {
  id: "brightness",
  name: "Brightness (start here)",
  fragment,
  tutorial,
  params: [
    { uniform: "uBrightness", label: "Brightness", kind: "slider", default: 1, min: 0, max: 4, step: 0.01 },
  ],
};
