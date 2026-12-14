import { createShader } from "./createShader";
import type { ShaderPreset } from "./types";

export const SHADER_PRESETS: readonly ShaderPreset[] = [
  {
    id: "none",
    name: "Original",
    create: () => ({ filter: null }),
  },
  {
    id: "grayscale",
    name: "Grayscale",
    create: () => createShader("grayscale", `
      void main() {
        vec4 color = texture(uTexture, vTextureCoord);
        float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));
        finalColor = vec4(vec3(luma), color.a);
      }
    `),
  },
  {
    id: "invert",
    name: "Invert",
    create: () => createShader("invert", `
      void main() {
        vec4 color = texture(uTexture, vTextureCoord);
        finalColor = vec4(color.a - color.rgb, color.a);
      }
    `),
  },
  {
    id: "wave",
    name: "Wave",
    create: () => createShader("wave", `
      const float AMPLITUDE_PX = 12.0;
      const float FREQUENCY = 18.0;

      void main() {
        vec2 offset = vec2(sin(screenUv().y * FREQUENCY + uTime * 3.0), 0.0) * AMPLITUDE_PX;
        finalColor = sampleClamped(vTextureCoord + offset * uInputSize.zw);
      }
    `),
  },
  {
    id: "chromatic",
    name: "Chromatic aberration",
    create: () => createShader("chromatic", `
      const float SPREAD_PX = 6.0;

      void main() {
        vec2 dir = (screenUv() - 0.5) * SPREAD_PX * uInputSize.zw;
        vec4 center = texture(uTexture, vTextureCoord);
        float r = sampleClamped(vTextureCoord + dir).r;
        float b = sampleClamped(vTextureCoord - dir).b;
        finalColor = vec4(r, center.g, b, center.a);
      }
    `),
  },
  {
    id: "pixelate",
    name: "Pixelate",
    create: () => createShader("pixelate", `
      const float BLOCK_PX = 10.0;

      void main() {
        vec2 px = vTextureCoord * uInputSize.xy;
        vec2 snapped = (floor(px / BLOCK_PX) + 0.5) * BLOCK_PX;
        finalColor = sampleClamped(snapped * uInputSize.zw);
      }
    `),
  },
  {
    id: "crt",
    name: "CRT",
    create: () => createShader("crt", `
      void main() {
        vec2 uv = screenUv();
        vec4 color = texture(uTexture, vTextureCoord);
        float scanline = 0.75 + 0.25 * sin(gl_FragCoord.y * 3.14159);
        float vignette = smoothstep(0.85, 0.3, length(uv - 0.5));
        float flicker = 0.97 + 0.03 * sin(uTime * 60.0);
        finalColor = vec4(color.rgb * scanline * vignette * flicker, color.a);
      }
    `),
  },
  {
    id: "plasma",
    name: "Plasma (generator)",
    create: () => createShader("plasma", `
      void main() {
        vec2 p = screenUv() * 8.0;
        float v = sin(p.x + uTime) + sin(p.y + uTime * 1.3) + sin(p.x + p.y + uTime * 0.7);
        vec3 color = 0.5 + 0.5 * cos(v + vec3(0.0, 2.1, 4.2));
        finalColor = vec4(color, 1.0);
      }
    `),
  },
];
