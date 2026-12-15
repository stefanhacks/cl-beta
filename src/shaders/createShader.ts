import { Filter, GlProgram, UniformGroup, defaultFilterVert } from "pixi.js";
import type { ShaderInstance } from "./types";

/**
 * Declarations every preset fragment can rely on. Pixi's GlProgram adds the
 * `#version 300 es` and precision headers itself.
 * - `uInputSize`: xy = input texture size in px, zw = 1 / size.
 * - `uOutputFrame`: zw = size of the filtered area in px.
 * - `uInputClamp`: valid uv range of the input texture (it is pooled, so it can be larger).
 * The two uniforms shared with Pixi's default vertex shader must be `highp` to match it, or the program won't link.
 * - `screenUv()`: 0..1 across the filtered area, independent of texture pooling.
 */
const PREAMBLE = `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform highp vec4 uInputSize;
uniform highp vec4 uOutputFrame;
uniform vec4 uInputClamp;
uniform float uTime;

vec2 screenUv() {
  return vTextureCoord * uInputSize.xy / uOutputFrame.zw;
}

vec4 sampleClamped(vec2 uv) {
  return texture(uTexture, clamp(uv, uInputClamp.xy, uInputClamp.zw));
}
`;

/** Builds a WebGL filter from a fragment body. `uTime` is driven by `update`. */
export const createShader = (name: string, fragment: string): ShaderInstance => {
  const timeUniforms = new UniformGroup({ uTime: { value: 0, type: "f32" } });

  const filter = new Filter({
    glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment: PREAMBLE + fragment, name }),
    resources: { timeUniforms },
  });

  return {
    filter,
    update: (seconds) => {
      timeUniforms.uniforms.uTime = seconds;
    },
  };
};
