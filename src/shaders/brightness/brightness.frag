uniform float uBrightness;

void main() {
  vec4 color = texture(uTexture, vTextureCoord);
  finalColor = vec4(color.rgb * uBrightness, color.a);
}
