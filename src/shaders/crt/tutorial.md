## What it does

Old CRT monitors drew the picture as horizontal lines with dark gaps between them, were darker at the edges than in the middle, and flickered slightly. This shader layers those three effects. Each one is a brightness multiplier, and the final colour is the scene multiplied by all three.

That structure is worth noticing: many "looks" in games are a stack of small, independent multipliers like this.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

### Scanlines

{{code 12-14}}

Line 12 gets this pixel's vertical position in pixels, as in the Pixelate shader.

Line 13 makes a wave out of it. `sin(pixelY * 2.0 * PI / uLineSize)` completes one full cycle every `uLineSize` pixels. `sin` gives `-1.0` to `1.0`, and `0.5 + 0.5 * ...` remaps that to `0.0` to `1.0`. You'll use this **remap** all the time, since many functions produce `-1..1` and colours want `0..1`.

Line 14 turns the wave into a brightness: `1.0` where the wave is at `0.0`, and `1.0 - uLineStrength` where it's at `1.0`. With strength `0.40`, rows swing between full brightness and 60%.

Why a smooth `sin` instead of hard on/off lines with `step`? Hard lines two or three pixels apart look harsh and shimmer as things move. The soft wave is closer to the glow of a real tube.

### Vignette

{{code 16-17}}

`length(uv - 0.5)` is the distance from the centre of the screen: `0.0` in the middle, about `0.71` in the corners. It's the same re-centring as in the Chromatic aberration tutorial.

`smoothstep(0.2, 0.8, d)` is `0.0` below `0.2`, `1.0` above `0.8`, and a smooth S-curve in between: a soft version of `step`. So the middle of the screen is untouched, and the darkening fades in towards the edges. `uVignette` sets how dark it gets, and `1.0 - ...` flips it into a brightness multiplier.

A detail that bites people: `smoothstep` requires the first edge to be smaller than the second. Writing `smoothstep(0.8, 0.2, d)` to get the reversed curve is tempting, and it often works, but the result is officially undefined and can break on some GPUs. Flip the result with `1.0 -` instead, as here.

Because `uv` runs `0..1` on both axes, the distance is measured in a squashed space. On a wide viewport the vignette is an ellipse that follows the viewport's shape, not a circle. For a vignette that's usually what you want.

### Flicker

{{code 19}}

`sin(uTime * 60.0)` oscillates about ten times a second (`60 / 2π ≈ 9.5`). The same remap to `0..1`, scaled by `uFlicker`, gives a small brightness dip. It only depends on time, so it's identical for every pixel: the whole screen pulses together.

### Putting it together

{{code 21}}

All three are multipliers between `0.0` and `1.0`, so multiplying them combines them. The order doesn't matter, and setting any strength to `0` makes that multiplier exactly `1.0`, which removes it.

## Experiments

- Set everything to `0` except one effect, to see each one on its own.
- Set **Line size** to `2` px and **Line strength** to `1`. Every other row goes black. If your browser zoom isn't 100% (try 110% or 125%), the lines look uneven: the wave is sampled at pixel centres that no longer line up with it. A small taste of **aliasing**.
- Push **Vignette** to `1`. The corners go fully black and it reads as a spotlight.
- Set **Flicker** high. It quickly becomes unpleasant, which is why real uses keep it tiny.

## Going further

- Curve the screen: before sampling, push `vTextureCoord` outwards based on its distance from the centre, like a real tube's bulge. Use `sampleClamped` for the read.
- Tint the lines green: multiply the colour by `mix(vec3(1.0), vec3(0.8, 1.0, 0.8), wave)` for a phosphor look.
- Scroll the scanlines: add `uTime * 20.0` to `pixelY`.
