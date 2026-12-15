uniform float uSpeed;
uniform float uTimeOfDay;
uniform float uSunSize;

const float TAU = 6.28318530718;
const vec3 DAY_TOP = vec3(0.10, 0.35, 0.80);
const vec3 DAY_HORIZON = vec3(0.65, 0.85, 1.00);
const vec3 SUNSET_TOP = vec3(0.25, 0.20, 0.50);
const vec3 SUNSET_HORIZON = vec3(1.00, 0.45, 0.15);
const vec3 NIGHT_TOP = vec3(0.01, 0.01, 0.05);
const vec3 NIGHT_HORIZON = vec3(0.05, 0.07, 0.20);

void main() {
  vec2 uv = screenUv();
  float cycle = uTimeOfDay + uTime * uSpeed;
  float dusk = 0.5 - 0.5 * cos(cycle * TAU);
  float toSunset = smoothstep(0.2, 0.5, dusk);
  float toNight = smoothstep(0.55, 0.85, dusk);

  vec3 top = mix(mix(DAY_TOP, SUNSET_TOP, toSunset), NIGHT_TOP, toNight);
  vec3 horizon = mix(mix(DAY_HORIZON, SUNSET_HORIZON, toSunset), NIGHT_HORIZON, toNight);
  vec3 sky = mix(top, horizon, uv.y * uv.y);

  vec2 px = uv * uOutputFrame.zw;
  vec2 sun = vec2(0.5, mix(0.1, 1.7, dusk)) * uOutputFrame.zw;
  float glow = exp(-length(px - sun) / uSunSize);
  vec3 sunColour = mix(vec3(1.0, 0.95, 0.8), vec3(1.0, 0.5, 0.2), toSunset);
  finalColor = vec4(sky + sunColour * glow, 1.0);
}
