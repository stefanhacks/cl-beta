uniform float uBlockSize;
uniform float uShowGrid;

void main() {
  vec2 pixel = vTextureCoord * uInputSize.xy;
  vec2 cell = floor(pixel / uBlockSize);
  vec2 cellCenter = (cell + 0.5) * uBlockSize;
  vec4 color = sampleClamped(cellCenter * uInputSize.zw);

  vec2 insideCell = pixel - cell * uBlockSize;
  float onEdge = step(insideCell.x, 1.0) + step(insideCell.y, 1.0);
  float darken = 0.5 * uShowGrid * min(onEdge, 1.0);
  finalColor = vec4(color.rgb * (1.0 - darken), color.a);
}
