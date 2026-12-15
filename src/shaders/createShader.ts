import { Filter, GlProgram, UniformGroup, defaultFilterVert } from "pixi.js";
import preamble from "./preamble.glsl?raw";
import type { ShaderInstance, ShaderPreset } from "./types";

export { preamble };

interface FloatUniform {
  value: number;
  type: "f32";
}

/**
 * Compiles a preset into a WebGL filter. `uInputSize` and `uOutputFrame` are declared `highp` in the
 * preamble because Pixi's default filter vertex shader uses them at that precision; a mismatch fails to link.
 */
export const createShader = (preset: ShaderPreset): ShaderInstance => {
  const structure: Record<string, FloatUniform> = { uTime: { value: 0, type: "f32" } };
  preset.params.forEach((param) => {
    structure[param.uniform] = { value: param.default, type: "f32" };
  });

  const uniforms = new UniformGroup(structure);
  const values: Record<string, number> = uniforms.uniforms;

  const fragment = `${preamble}\n${preset.fragment}`;
  const filter = new Filter({
    glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: preset.id }),
    resources: { uniforms },
  });

  return {
    filter,
    update: (seconds) => {
      values.uTime = seconds;
    },
    getParam: (uniform) => values[uniform],
    setParam: (uniform, value) => {
      if (uniform in values) {
        values[uniform] = value;
      }
    },
  };
};
