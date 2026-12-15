uniform float uRadius;
uniform float uSamples;
uniform float uGaussian;

void main() {
  int samples = int(uSamples);
  vec4 sum = vec4(0.0);
  float totalWeight = 0.0;

  for (int y = -samples; y <= samples; y++) {
    for (int x = -samples; x <= samples; x++) {
      vec2 grid = vec2(x, y) / float(samples);
      float gauss = exp(-2.0 * dot(grid, grid));
      float weight = mix(1.0, gauss, uGaussian);
      vec2 offset = grid * uRadius * uInputSize.zw;
      sum += sampleClamped(vTextureCoord + offset) * weight;
      totalWeight += weight;
    }
  }

  finalColor = sum / totalWeight;
}
