## Start here

This first tutorial is longer than the others because it also explains what a shader *is*, and how this project runs one. The other tutorials assume you've read it.

## What you are looking at

The picture is a small test scene drawn with Pixi: a checkerboard that sweeps through every hue, and a ring of white circles orbiting the centre. It's drawn the normal way, with shapes. The shader comes after: Pixi first draws the scene into an invisible image (a **texture**), then runs our shader to decide the final colour of every pixel in the viewport.

This shader is the simplest useful one: it multiplies every colour by a number. At `1.00` you see the scene unchanged, so it doubles as the "original" to compare the other shaders against.

## Try it

{{controls}}

Drag **Brightness** down to `0` and the screen goes black. Drag it up to `4` and the light squares turn almost white, while the dark ones still keep some colour. By the end of this page you'll know exactly why.

## What is a fragment shader?

A fragment shader is a tiny program that answers one question: *what colour is this pixel?* The GPU runs it once for every pixel, all at roughly the same time. A 1920×1080 viewport is about two million runs, every frame.

That has consequences that shape how every shader is written:

- Each run only knows about its own pixel. It can't ask a neighbour what colour it picked, and it can't remember anything from the previous frame.
- It *can* read any pixel of the input texture, though. Reading from somewhere other than "here" is how effects like waves and blurs seem to move things around.
- There's no `console.log`. When something is wrong, you see it as a wrong colour, or a black screen.

The language is **GLSL** (OpenGL Shading Language). It looks like C: typed variables, `;` at the end of statements, and a `main` function as the entry point.

## The code

{{code}}

That's the whole shader. Six lines, and only two of them do any work.

## Line by line

{{code 1}}

A **uniform** is a value that JavaScript hands to the shader. It's called uniform because it's the same for every pixel in a frame: all two million runs see the same `uBrightness`. The slider above writes to it. In this project every uniform starts with `u` (and is highlighted in the code), so you can tell at a glance which values come from outside.

`float` is the type: a decimal number. GLSL is strict about this. `1` is an integer and `1.0` is a float, and mixing them, as in `float x = 1;`, is a compile error. Get in the habit of writing the `.0`.

{{code 3-4}}

`main` runs once per pixel. The first thing it does is read the scene's colour at this pixel's position:

- `uTexture` is the scene, rendered to a texture.
- `vTextureCoord` is where *this* pixel sits on that texture. It's a `vec2`: two floats, `x` and `y`. Texture coordinates are not pixels: they go from `0.0` to `1.0` across the texture, with `(0, 0)` at the top-left.
- `texture(...)` reads the colour at that position. This is called **sampling**.

The result is a `vec4`: four floats for red, green, blue and alpha (opacity). Colours in shaders go from `0.0` to `1.0`, not `0` to `255`. Pure red is `vec4(1.0, 0.0, 0.0, 1.0)`.

You can pull components out with `.r`, `.g`, `.b` and `.a`, and grab several at once: `color.rgb` is a `vec3` with the first three. This is called **swizzling**, and you can even reorder: `color.bgr` is a valid `vec3` with red and blue swapped. `.x`, `.y`, `.z` and `.w` are aliases for the same four slots, used when a vector means a position rather than a colour.

{{code 5}}

`finalColor` is the output: whatever you assign to it becomes this pixel's colour.

`color.rgb * uBrightness` multiplies all three channels by the same number in one go: math between a vector and a single float applies to each component. Then `vec4(...)` builds a new four-component vector out of a `vec3` and one more float. We keep the original alpha, so anything transparent stays transparent.

Now, why do bright squares turn white before dark ones? Colours above `1.0` can't be displayed, so they're **clamped** to `1.0` when written out. A channel at `0.8` hits that ceiling at brightness `1.25`; a channel at `0.3` needs `3.33`. Each channel clips on its own: as more of them reach `1.0`, the colour gets paler, and once all three are there it's white. The light squares have higher values in every channel, so they get there first.

## The shared preamble

`uTexture`, `vTextureCoord` and `finalColor` aren't declared in the shader above. This project adds the same few lines to the top of every shader, so each tutorial's code can focus on its effect. Here they are:

{{preamble}}

You'll meet these again:

- `in vec2 vTextureCoord` (line 4): `in` means the value comes from the previous stage of the pipeline, the *vertex shader*, which Pixi provides. It's different for every pixel.
- `out vec4 finalColor` (line 5): `out` marks the result.
- `uInputSize` (line 8): the texture's size in pixels in `.xy`, and `1.0 / size` in `.zw`. Multiplying a distance in pixels by `.zw` turns it into a distance in texture coordinates. The Wave and Pixelate shaders rely on this.
- `uTime` (line 11): seconds since you picked the shader. Everything animated is built on it.
- `screenUv()` (lines 14–16): this pixel's position from `0.0` to `1.0` across the visible area. You'd think `vTextureCoord` already is that, but Pixi reuses textures from a pool, and the texture is usually bigger than the area that holds the scene. `screenUv()` corrects for the difference.
- `sampleClamped()` (lines 19–21): `texture()` that refuses to read outside the scene. When a shader reads from a shifted position, near the edges it would otherwise pick up leftovers from the unused part of that pooled texture.

The two `highp` words on lines 8 and 9 ask for high-precision floats. Pixi's vertex shader uses these two uniforms at high precision, and WebGL refuses to link two stages that disagree.

"Pixels" here means CSS pixels, the same units as the page layout. On a high-density screen the GPU actually runs more fragments than that, so the effects keep the same size on every device.

## How it reaches the screen

The path from slider to pixel:

1. The slider calls `setParam("uBrightness", value)` on the active shader, which updates a Pixi `UniformGroup`.
2. Every frame, Pixi renders the scene (checkerboard and circles) into a texture.
3. It then draws one rectangle over the viewport, running our fragment shader once per pixel, with `uTexture` bound to the scene and the uniforms uploaded.
4. The result lands on the canvas.

Pixi calls this whole mechanism a **filter**. A filter's shader always receives the rendered texture of whatever it's applied to, which is why every shader here starts from `uTexture`.

## How this project is organised

Each shader is a folder in `src/shaders/`, with three files:

- `<name>.frag`: the GLSL code shown on these pages. It's the same file that runs; nothing is copied.
- `index.ts`: the name, and the list of `params`. Each param becomes a `uniform float` in the shader and a control in the tutorial.
- `tutorial.md`: this text.

To add a shader, copy a folder, rename things, and add it to the list in `src/shaders/index.ts`.

## Experiments

- Set **Brightness** to `0.5`. Everything halves. Darkening doesn't lose information the way brightening does: nothing reaches `0.0` unless it was already black.
- Set it to `1.30` and look at the white circles. They were already at `1.0`, so they can't change. Brightness can only *add* clipping, never undo it.
- Push it to `4` and compare a light square with the dark one next to it. The light one is nearly white. The dark one is brighter but still clearly coloured: its weakest channel started so low that even four times it is still well under `1.0`.

## Going further

Run `npm run dev` and edit `src/shaders/brightness/brightness.frag`; the page reloads with your change. A few things to try:

- Brighten only the red channel: `vec3(color.r * uBrightness, color.g, color.b)` instead of `color.rgb * uBrightness`.
- Swap channels with a swizzle: `finalColor = vec4(color.bgr, color.a);`.
- Ignore the scene and paint the coordinates themselves: `finalColor = vec4(vTextureCoord, 0.0, 1.0);`. Red grows to the right and green grows downwards. Notice it probably doesn't reach full yellow in the bottom-right corner: that's the pooled texture being larger than the scene. Swap in `screenUv()` and it does.
