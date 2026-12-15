## What it does

The shaders so far changed colours. This one moves things: every row of pixels slides left or right by a different amount, following a sine wave that scrolls over time.

The key idea: a shader can't move a pixel. Each run decides the colour of its own pixel and nothing else. What it *can* do is read the scene from somewhere else. To make the image appear shifted right, each pixel reads from a bit to its left. Nearly every distortion effect is built on this inversion.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

{{code 5}}

`TAU` is 2π, a full turn in radians. `sin` repeats every `TAU`, so multiplying by it lets us count in whole waves rather than radians.

{{code 8-9}}

`screenUv()` gives this pixel's position from `0.0` (top) to `1.0` (bottom) of the viewport, whatever its size in pixels.

The **phase** is where on the wave this row sits. Ignore time for a moment: `uv.y * uWaves * TAU` goes from `0` at the top to `uWaves * TAU` at the bottom, so with **Waves** at `3` the sine completes three full cycles down the screen.

Adding `uTime * uSpeed` shifts the phase as time passes, which slides the pattern. With a positive speed the crests travel upwards; a negative speed sends them down.

{{code 10-11}}

`sin` returns a value between `-1.0` and `1.0`. Multiplied by `uAmplitude`, that's a shift between minus and plus that many pixels.

Line 11 converts pixels to texture coordinates. Texture coordinates run from `0` to `1`, so one pixel is `1.0 / width` of them. `uInputSize.zw` holds exactly `1.0 / width` and `1.0 / height`, precomputed by Pixi. Thinking in pixels and converting at the end is a good habit: the effect stays the same size whatever the window size.

The offset is `vec2(shiftPx, 0.0)`, so it's horizontal only.

{{code 12}}

Read the scene at the shifted position. If a row's shift is `+10` px, every pixel in it shows what's 10 px to its right, so the row *appears* to move left. The direction feels backwards at first; that's the inversion from the start of this page.

`sampleClamped` is used instead of `texture` because near the left and right edges, the shifted position falls outside the scene. Clamping repeats the edge pixel instead, so you see slightly stretched edge columns rather than garbage.

## Experiments

- Set **Speed** to `0`. The wave freezes, and it's easier to see that every row is simply shifted sideways. The circles turn wavy because their rows shift by different amounts.
- Set **Waves** to `0`. Every row now has the same phase, so the whole image sways left and right together.
- Push **Waves** to the maximum with an amplitude of `2` or `3` px. Each wave is only a few pixels tall, and the image shimmers like heat haze.
- Move the **Speed** slider while it's running and watch the wave jump. The phase is `uTime * uSpeed`, so a new speed changes the phase everywhere at once: 10 seconds in, going from `3` to `4` skips the wave forward by 10 radians in a single frame. The usual fix is to accumulate the phase in JavaScript (`phase += speed * deltaSeconds`) and send that as the uniform. A classic shader gotcha.
- Set **Amplitude** to `40` and look at the left and right edges. Those stretched columns are `sampleClamped` repeating the edge pixel.

## Going further

- Make it vertical: use `uv.x` in the phase and `vec2(0.0, shiftPx)` as the offset.
- Do both for a watery wobble: a horizontal shift driven by `uv.y` plus a vertical shift driven by `uv.x`, each at its own speed.
- Make the wave grow towards the bottom: multiply `shiftPx` by `uv.y`.
