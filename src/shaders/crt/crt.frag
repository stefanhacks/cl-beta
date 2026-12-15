uniform float uLineSize;
uniform float uLineStrength;
uniform float uVignette;
uniform float uFlicker;

const float PI = 3.14159265359;

void main() {
  vec2 uv = screenUv();
  vec4 color = texture(uTexture, vTextureCoord);

  float pixelY = vTextureCoord.y * uInputSize.y;
  float wave = 0.5 + 0.5 * sin(pixelY * 2.0 * PI / uLineSize);
  float scanline = 1.0 - uLineStrength * wave;

  float distanceFromCenter = length(uv - 0.5);
  float vignette = 1.0 - uVignette * smoothstep(0.2, 0.8, distanceFromCenter);

  float flicker = 1.0 - uFlicker * (0.5 + 0.5 * sin(uTime * 60.0));

  finalColor = vec4(color.rgb * scanline * vignette * flicker, color.a);
}
