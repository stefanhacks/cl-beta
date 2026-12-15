uniform float uAmount;
uniform float uRed;
uniform float uGreen;
uniform float uBlue;

void main() {
  vec4 color = texture(uTexture, vTextureCoord);
  vec3 inverted = color.a - color.rgb;
  vec3 mask = vec3(uRed, uGreen, uBlue) * uAmount;
  finalColor = vec4(mix(color.rgb, inverted, mask), color.a);
}
