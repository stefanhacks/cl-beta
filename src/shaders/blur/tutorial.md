## What it does

Each pixel becomes the average of the pixels around it, so sharp edges spread out and the image goes soft.

Chromatic aberration read the scene three times per pixel. A blur needs many more reads, too many to write out by hand, so this is the first shader with a **loop**. It also shows how to average with **weights**, where some samples count for more than others.

## Try it

{{controls}}

**Radius** is how far out, in pixels, the samples reach. **Samples per side** is how many samples sit between the centre and that radius in each direction. **Gaussian** switches between an even average and one that favours the centre.

## The code

{{code}}

## Line by line

{{code 6}}

Uniforms in this project are always `float`, but a loop counter is an `int`. `int(...)` converts, dropping any fractional part. The slider's step is `1`, so `uSamples` is always a whole number anyway.

{{code 7-8}}

Two running totals: the weighted sum of colours, and the sum of the weights. Variables declared inside `main` have no default value in GLSL, so they must be initialised.

{{code 10-11}}

Two nested `for` loops, written as in C or TypeScript, visit a square grid of offsets from `-samples` to `+samples` on each axis. With **Samples per side** at `4` that's 9 × 9 = 81 iterations, and 81 texture reads, per pixel.

In WebGL 1, loop bounds had to be constants known at compile time. WebGL 2 (GLSL ES 3.00, which this project uses) lets them depend on a uniform, as here. The GPU still runs the loop separately in every pixel, so each extra step costs everywhere at once.

{{code 12}}

`vec2(x, y)` builds a vector from two `int`s; the constructor converts them to `float`. Dividing by `float(samples)` maps the grid onto `-1.0..1.0` on each axis, whatever the sample count. Mixing `int` and `float` in arithmetic without converting is a compile error in GLSL, so `float(...)` is needed here.

{{code 13-14}}

`exp` was introduced in the Sunset sky tutorial. With `v = -2.0 * dot(grid, grid)` as its input, and `dot(grid, grid)` being the squared distance from the centre, this is a **Gaussian** bell curve: `1.0` at the centre, `exp(-2.0) ≈ 0.135` at the middle of each side of the square, and `exp(-4.0) ≈ 0.018` in the corners.

The `mix` toggles between that curve and a flat `1.0`. A flat weight gives every sample an equal vote: a **box blur**. Gaussian weights let the centre dominate and fade out smoothly, which is how real out-of-focus light behaves, and they avoid the box blur's square look.

{{code 15-17}}

The grid position, scaled by **Radius** in pixels and converted to texture coordinates as in the Wave tutorial. Each read goes through `sampleClamped`, because near the edges the offset falls outside the scene.

The colour is multiplied by its weight and added to the sum, and the weight to its own total.

{{code 21}}

Dividing by the total weight turns the sum into a **weighted average**. Without it, a bigger grid or heavier weights would brighten the image. The centre weight is always `1.0`, so the total is never zero.

The whole `vec4` is averaged, alpha included. That's correct only because colours are premultiplied (see the Invert tutorial): a half-transparent pixel already contributes half its colour. With straight alpha, transparent pixels' hidden colours would bleed into the result.

## Experiments

- Turn **Gaussian** off, set **Radius** to `40` px and **Samples per side** to `1`. Each orb turns into nine faint copies, 40 px apart: a 3 × 3 grid of samples that is too sparse. This is **undersampling**.
- Keep **Radius** at `40` px and raise **Samples per side** to `6`. The copies merge into a smooth blur. The samples are now under 7 px apart, close enough that no gap shows.
- With **Gaussian** off and **Radius** at `20` px, look at the orbs: they spread into square, slightly cross-shaped glows, the shape of the sample grid. Turn **Gaussian** on and they go round again (and less blurry, since the far samples now count for little).
- Set **Radius** to `0` px. The image is sharp again, but the GPU still reads the same pixel 81 times. Cost doesn't depend on what the result looks like.

## Going further

- Motion blur: replace line 12 with `vec2 grid = vec2(x, 0) / float(samples);`. Every row of the grid now samples the same horizontal line, so the blur only goes sideways. It's wasteful (the `y` loop repeats the same reads), but it shows the idea.
- Sharpen: replace line 21 with `finalColor = 2.0 * sampleClamped(vTextureCoord) - sum / totalWeight;`. Subtracting the blur from the original exaggerates the difference between them, which is how an **unsharp mask** works.
- Real blurs are usually two passes, one horizontal and one vertical. Each pass is a single loop, so a 13-sample-wide blur costs 13 + 13 reads instead of 13 × 13. That needs two filters in a row, which this project's one-filter viewer doesn't do.
