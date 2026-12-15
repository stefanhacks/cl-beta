import type { Filter } from "pixi.js";

interface BaseParam {
  /** GLSL uniform name, declared as `uniform float <name>;` in the preset's fragment. */
  uniform: string;
  label: string;
  default: number;
}

export interface SliderParam extends BaseParam {
  kind: "slider";
  min: number;
  max: number;
  step: number;
  unit?: string;
}

/** Sent to the shader as `1.0` (on) or `0.0` (off). */
export interface ToggleParam extends BaseParam {
  kind: "toggle";
}

export type ShaderParam = SliderParam | ToggleParam;

export interface ShaderPreset {
  /** Used in the URL hash, so keep it URL-safe. */
  id: string;
  name: string;
  /** GLSL fragment source. `preamble.glsl` is prepended to it at compile time. */
  fragment: string;
  /** Every float uniform the fragment declares, except `uTime`. Each one gets a control. */
  params: readonly ShaderParam[];
  /** Tutorial text in the Markdown subset documented in `src/tutorial/parse.ts`. */
  tutorial: string;
}

export interface ShaderInstance {
  filter: Filter;
  /** Called every frame with the seconds elapsed since the preset was selected. */
  update: (seconds: number) => void;
  getParam: (uniform: string) => number;
  setParam: (uniform: string, value: number) => void;
}
