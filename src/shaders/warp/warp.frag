uniform float uLanes;
uniform float uSpeed;
uniform float uTrail;
uniform float uScene;

const float TAU = 6.28318530718;
const vec3 STREAK = vec3(0.75, 0.85, 1.0);

highp float hash(highp float n) {
  return fract(sin(n) * 43758.5453);
}

void main() {
  vec2 p = (screenUv() - 0.5) * uOutputFrame.zw + 0.25;
  float radius = length(p) / length(0.5 * uOutputFrame.zw);
  float around = atan(p.y, p.x) / TAU + 0.5;

  float lane = floor(around * uLanes);
  float phase = fract(hash(lane) + uTime * uSpeed * (0.5 + hash(lane + 0.5)));
  float head = phase * phase;
  float behind = head - radius;
  float trail = uTrail * head + 0.001;
  float glow = step(0.0, behind) * max(1.0 - behind / trail, 0.0);
  float thin = step(abs(fract(around * uLanes) - 0.5), 0.1);

  vec3 scene = texture(uTexture, vTextureCoord).rgb * uScene;
  finalColor = vec4(scene + STREAK * glow * thin, 1.0);
}
