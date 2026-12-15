// Prepended to every shader in this project by createShader.ts.
// Pixi adds the "#version 300 es" and precision lines above this.

in vec2 vTextureCoord;   // where this pixel reads from the input texture
out vec4 finalColor;     // the colour this pixel ends up with

uniform sampler2D uTexture;      // the scene, already rendered into a texture
uniform highp vec4 uInputSize;   // xy = texture size in px, zw = 1.0 / size
uniform highp vec4 uOutputFrame; // zw = size of the filtered area in px
uniform vec4 uInputClamp;        // the part of the texture that holds the scene
uniform float uTime;             // seconds since this shader was selected

// 0..1 across the visible area, whatever the texture's real size.
vec2 screenUv() {
  return vTextureCoord * uInputSize.xy / uOutputFrame.zw;
}

// Like texture(), but never reads outside the scene.
vec4 sampleClamped(vec2 uv) {
  return texture(uTexture, clamp(uv, uInputClamp.xy, uInputClamp.zw));
}
