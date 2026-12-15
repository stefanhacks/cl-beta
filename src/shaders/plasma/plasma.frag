uniform float uScale;
uniform float uSpeed;
uniform float uHueShift;
uniform float uMix;

void main() {
  vec2 p = screenUv() * uScale;
  float t = uTime * uSpeed;

  float v = sin(p.x + t);
  v += sin(p.y + t * 1.3);
  v += sin(p.x + p.y + t * 0.7);
  v += sin(length(p - uScale * 0.5) * 1.5 - t);

  vec3 plasma = 0.5 + 0.5 * cos(v + uHueShift + vec3(0.0, 2.1, 4.2));
  vec4 scene = texture(uTexture, vTextureCoord);
  finalColor = vec4(mix(scene.rgb, plasma, uMix), scene.a);
}
