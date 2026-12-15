import { brightness } from "./brightness";
import { grayscale } from "./grayscale";
import { invert } from "./invert";
import { wave } from "./wave";
import { chromatic } from "./chromatic";
import { pixelate } from "./pixelate";
import { crt } from "./crt";
import { plasma } from "./plasma";
import { sky } from "./sky";
import { blur } from "./blur";
import { warp } from "./warp";
import { water } from "./water";
import type { ShaderPreset } from "./types";

/** Menu order. To add a shader, create a folder like `./wave` and list it here. */
export const SHADER_PRESETS: readonly ShaderPreset[] = [
  brightness,
  grayscale,
  invert,
  wave,
  chromatic,
  pixelate,
  crt,
  plasma,
  sky,
  blur,
  warp,
  water,
];
