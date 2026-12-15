uniform float uSpread;
uniform float uRadial;

void main() {
  vec2 fromCenter = (screenUv() - 0.5) * 2.0;
  vec2 direction = mix(vec2(1.0, 0.0), fromCenter, uRadial);
  vec2 offset = direction * uSpread * uInputSize.zw;

  vec4 color = texture(uTexture, vTextureCoord);
  float red = sampleClamped(vTextureCoord + offset).r;
  float blue = sampleClamped(vTextureCoord - offset).b;
  finalColor = vec4(red, color.g, blue, color.a);
}
