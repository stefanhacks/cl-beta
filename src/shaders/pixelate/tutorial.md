## What it does

Pixelate shows the scene as if it were built from large square blocks, each filled with a single colour taken from its centre. It's the first shader here that thinks in **grids**: dividing the screen into cells and making every pixel in a cell behave the same way.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

{{code 5}}

`vTextureCoord` is in texture coordinates, `0` to `1`. Multiplying by `uInputSize.xy`, the texture's size in pixels, gives this pixel's position in pixels. Working in pixels makes "blocks of 10 px" easy to express.

{{code 6}}

The core trick. Dividing by the block size says how many blocks along you are: pixel `37` with blocks of `10` is at `3.7`. `floor` drops the fraction, leaving `3`, the **cell index**. Every pixel from `30` to `39.99` gets the same `3`, and that sameness is what creates the blocks.

It works on both axes at once, because `/` and `floor` operate on each component of the `vec2`.

{{code 7-8}}

Turn the cell index back into pixels: cell `3` starts at `3 * 10 = 30`. Adding `0.5` *before* multiplying lands in the middle of the cell instead, at `35`. Then convert back to texture coordinates with `uInputSize.zw` and sample.

Every pixel in a cell computes the same `cellCenter`, so every pixel in it reads the same colour. Why the centre rather than the corner? The corner works too, but the image would appear shifted up and left by half a block. Remove the `+ 0.5` and you'll see it.

{{code 10-13}}

The optional grid lines. `insideCell` is the position within the current cell, from `0` up to `uBlockSize` pixels.

`step(edge, x)` returns `0.0` if `x` is below `edge`, and `1.0` otherwise: a threshold, written as a function. Here `step(insideCell.x, 1.0)` is `1.0` when `insideCell.x` is at most `1.0`, which is the first pixel column of each cell. The same for rows with `.y`. Adding the two gives `1.0` on a line, `2.0` where lines cross and `0.0` elsewhere, and `min(..., 1.0)` caps crossings back to `1.0`.

Line 12 turns that into an amount of darkening: up to 50%, and only if **Show grid** is ticked. `uShowGrid` is `0.0` or `1.0`, so it switches the whole term on or off. Line 13 applies it.

Using `step`, `min` and multiplication instead of `if` is the same idea as `mix` in earlier tutorials: express the decision as math, so every pixel runs exactly the same instructions.

## Experiments

- Tick **Show grid** and slowly change **Block size**. The cells always line up with the top-left corner, because that's where pixel coordinates start, and `floor` counts from there.
- Set **Block size** to `1`. The image looks normal, since every cell is a single pixel. Now tick **Show grid**: the whole image darkens, because every pixel is now the first pixel of its cell.
- Set the block size close to the size of the circles, around `50`. They turn into crosses and blobs depending on which cell centres land inside them, and as they move, cells pop on and off. That popping, with no smooth in-between, is part of what makes pixelation look lo-fi.

## Going further

- Different sizes per axis: replace `uBlockSize` with `vec2(uBlockSize * 2.0, uBlockSize)` for wide blocks.
- Animate the size: `float size = uBlockSize * (1.0 + 0.5 * sin(uTime));`, then use `size` everywhere instead.
- Round blocks: measure the distance from `pixel` to `cellCenter` with `length`, and output black where it's more than half the block size. Instant LED screen.
