## What it does

Cheap camera lenses can't focus every colour of light onto the same point, so red and blue edges drift apart, especially towards the edges of the picture. This is **chromatic aberration**. Games fake it to make an image feel filmed, or to sell an impact or a glitch.

The shader reads the red, green and blue channels from three slightly different positions.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

{{code 5}}

`screenUv()` runs from `0.0` to `1.0` across the viewport. Subtracting `0.5` moves the origin to the centre, so it runs from `-0.5` to `0.5`, and multiplying by `2.0` stretches that to `-1.0` to `1.0`. Now `fromCenter` says how far, and in which direction, this pixel is from the middle: `(0, 0)` at the centre, `(1, 1)` in the bottom-right corner, `(-1, 0)` in the middle of the left edge.

You'll re-centre coordinates like this constantly. Vignettes, ripples and lens effects are all about distance from a centre.

{{code 6}}

Two possible directions to push the colours, picked with `mix` (see the Grayscale tutorial):

- `vec2(1.0, 0.0)`: straight right, the same for every pixel. The colours split the same way everywhere, like a misaligned print.
- `fromCenter`: outwards from the centre, stronger the further out. Like a real lens: no split in the middle, the most in the corners.

`uRadial` is a toggle, `0.0` or `1.0`, so `mix` simply picks one.

{{code 7}}

Scale the direction by the spread in pixels, then convert to texture coordinates with `uInputSize.zw` (`1.0 / size`), as in the Wave shader.

{{code 9-12}}

Now the three reads:

- Green comes from the normal position, so it stays put.
- Red is read from `+ offset` and blue from `- offset`: pulled in opposite directions, symmetric around green.

`.r` and `.b` pick a single channel out of each sample, and line 12 assembles a new colour from the three parts.

That's three texture reads per pixel instead of one. Texture reads are among the more expensive things a shader does, but three is nothing to worry about. Blurs, which can take dozens, are where it starts to matter.

## Experiments

- Untick **Radial** and set **Spread** to `20` px. Look at the white circles: a red fringe on one side, blue on the other, and yellow and cyan just inside the edges, where one channel has moved away and left the other two.
- Tick **Radial** and compare the circles nearest the centre with those further out. The closer they are to the middle, the less they split.
- Set **Spread** to `0`. All three reads hit the same spot, and you get the original image back.
- Watch the checkerboard edges. The split is easiest to see where a light square meets a dark one. Flat areas hide it completely, because shifting a flat colour doesn't change anything. That's true of every distortion: it only shows where there's detail.

## Going further

- Pulse it: multiply `uSpread` by `abs(sin(uTime * 2.0))` for a throbbing glitch.
- Make the edges split even harder: multiply the offset by `length(fromCenter)` for a steeper falloff.
- Split all three channels, each in its own direction, for example 120° apart.
