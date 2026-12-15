uniform float uCellSize;
uniform float uFoam;
uniform float uSpeed;
uniform float uWobble;

const float TAU = 6.28318530718;
const vec3 DEEP = vec3(0.02, 0.30, 0.70);
const vec3 SHALLOW = vec3(0.10, 0.50, 0.85);
const vec3 FOAM = vec3(0.95, 0.98, 1.0);

highp vec2 hash2(highp vec2 cell) {
  highp vec2 n = vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)));
  return fract(sin(n) * 43758.5453);
}

void main() {
  vec2 p = screenUv() * uOutputFrame.zw / uCellSize;
  p += uWobble * sin(p.yx * 3.0 + uTime);
  vec2 cell = floor(p);
  float nearest = 9.0;
  float second = 9.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbour = cell + vec2(x, y);
      vec2 point = neighbour + 0.5 + 0.35 * sin(uTime * uSpeed + TAU * hash2(neighbour));
      float d = length(point - p);
      second = max(nearest, min(second, d));
      nearest = min(nearest, d);
    }
  }

  float edge = second - nearest;
  vec3 water = mix(DEEP, SHALLOW, step(edge, 3.0 * uFoam));
  finalColor = vec4(mix(water, FOAM, step(edge, uFoam)), 1.0);
}
