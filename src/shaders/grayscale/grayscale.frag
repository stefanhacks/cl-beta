uniform float uAmount;
uniform float uPerceptual;

const vec3 EQUAL_WEIGHTS = vec3(1.0 / 3.0);
const vec3 LUMA_WEIGHTS = vec3(0.299, 0.587, 0.114);

void main() {
  vec4 color = texture(uTexture, vTextureCoord);
  vec3 weights = mix(EQUAL_WEIGHTS, LUMA_WEIGHTS, uPerceptual);
  float gray = dot(color.rgb, weights);
  vec3 result = mix(color.rgb, vec3(gray), uAmount);
  finalColor = vec4(result, color.a);
}
