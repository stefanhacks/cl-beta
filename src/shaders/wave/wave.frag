uniform float uAmplitude;
uniform float uWaves;
uniform float uSpeed;

const float TAU = 6.28318530718;

void main() {
  vec2 uv = screenUv();
  float phase = uv.y * uWaves * TAU + uTime * uSpeed;
  float shiftPx = sin(phase) * uAmplitude;
  vec2 offset = vec2(shiftPx, 0.0) * uInputSize.zw;
  finalColor = sampleClamped(vTextureCoord + offset);
}
