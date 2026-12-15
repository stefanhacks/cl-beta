uniform float uCloudSize;
uniform float uCloudHeight;
uniform float uWind;
uniform float uSoftness;

const vec3 ZENITH = vec3(0.10, 0.35, 0.80);
const vec3 HORIZON = vec3(0.65, 0.85, 1.00);
const vec3 CLOUD = vec3(1.0);

float circle(vec2 point, vec2 centre, float radius) {
  return length(point - centre) - radius;
}

void main() {
  vec2 uv = screenUv();
  vec2 px = uv * uOutputFrame.zw;
  vec3 sky = mix(ZENITH, HORIZON, uv.y);

  float travel = uOutputFrame.z + 4.0 * uCloudSize;
  float start = 0.5 * travel;
  float x = mod(start + uTime * uWind, travel) - 2.0 * uCloudSize;
  vec2 centre = vec2(x, uCloudHeight * uOutputFrame.w);

  float d = circle(px, centre, uCloudSize);
  d = min(d, circle(px, centre + vec2(-1.1, 0.3) * uCloudSize, 0.7 * uCloudSize));
  d = min(d, circle(px, centre + vec2(1.0, 0.4) * uCloudSize, 0.6 * uCloudSize));
  d = max(d, px.y - (centre.y + 0.6 * uCloudSize));

  float cover = 1.0 - smoothstep(-uSoftness, uSoftness, d);
  finalColor = vec4(mix(sky, CLOUD, cover), 1.0);
}
