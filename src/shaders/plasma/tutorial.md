## What it does

Every shader so far started from the scene and changed it. This one mostly ignores it: it *generates* an image from nothing but each pixel's position and the time. The result is a classic demoscene effect called plasma.

Generators like this are how shaders draw backgrounds, procedural textures, skies, water and fire without any image files. The core skill is turning a position into a number with math, then turning that number into a colour.

## Try it

{{controls}}

**Mix with scene** blends the plasma over the original scene: at `0` you see only the scene, at `1` only the plasma.

## The code

{{code}}

## Line by line

{{code 7-8}}

`p` is the position, `0..1` across the screen, scaled up by `uScale`. A larger scale fits more of the pattern on screen, so the blobs get smaller. `t` is time, scaled by the speed.

{{code 10-13}}

The pattern is a sum of four waves. Each term is a `sin`, so each adds something between `-1` and `1`, and the total `v` lands between `-4` and `4`.

- Line 10 depends only on `p.x`: vertical stripes, sliding sideways over time.
- Line 11 depends only on `p.y`: horizontal stripes. The `1.3` makes them move at a different speed from the first.
- Line 12 uses `p.x + p.y`: diagonal stripes.
- Line 13 uses `length(p - uScale * 0.5)`, the distance from the centre of the screen. Points at the same distance form a circle, so this makes rings, travelling outwards over time (that's the `- t`).

Each one alone is just stripes or rings. Added together, the crests reinforce in some places and cancel out in others, and since each moves at its own speed, the pattern keeps changing. That's the whole secret of plasma: **several simple waves at different angles and speeds, added up**.

The odd numbers (`1.3`, `0.7`, `1.5`) keep the waves from lining up. With neat whole multiples, the pattern would visibly loop.

{{code 15}}

Now `v` has to become a colour. This line is a common way to build a palette:

- `cos(...)` gives `-1..1`, and `0.5 + 0.5 * ...` remaps it to `0..1`, a valid colour value.
- The argument is a `vec3`, so `cos` runs three times, once per channel. `v + vec3(0.0, 2.1, 4.2)` gives each channel the same input, but shifted. `2.1` is about a third of a full cycle (`2π / 3`), so red, green and blue peak at three evenly spaced points. As `v` changes, the colour walks around the colour wheel.
- `uHueShift` shifts all three channels together, rotating the whole palette.

Change the three offsets, or multiply `v` by a different amount per channel, and you get completely different palettes. This technique is known as a **cosine palette**.

{{code 16-17}}

The scene is still read, but only for the **Mix with scene** blend. At `uMix = 1.0` it has no effect on the output, although the GPU still pays for the read. A pure generator would skip line 16 entirely.

## Experiments

- Set **Speed** to `0` and **Scale** to `2`. With only a small part of the pattern on screen, the individual waves are easier to pick out.
- Push **Scale** to the maximum. The pattern gets busy and starts to look like noise.
- Drag **Hue shift** from one end to the other. The shapes stay put; only the colours rotate. `6.28` is one full turn, so both ends look the same.
- Set **Mix with scene** to `0.50`. The checkerboard shows through, like coloured lights playing over it.
- In a wide window, notice that the blobs are stretched horizontally. `screenUv()` runs `0..1` on both axes whatever the aspect ratio, so the pattern is squashed to fit. To fix it, multiply `p.x` by the width-to-height ratio, `uOutputFrame.z / uOutputFrame.w`.

## Going further

- Delete one of the four `v` lines at a time to see what each one contributes. (If you delete line 10, change line 11's `+=` to `=`.)
- Posterise: add `v = floor(v * 2.0) / 2.0;` before the palette line, for hard bands of colour.
- Try another palette: `0.5 + 0.5 * cos(v * vec3(1.0, 0.7, 0.4) + uHueShift)`.
