## What it does

The classic jump to light speed: streaks of light shoot out from the centre of the screen, faster and longer as they get closer to the edges, against the black of space. Like Plasma, it's a generator: the scene isn't read at all.

It teaches two new ideas. **Polar coordinates** describe a pixel by its angle and distance from a centre instead of by `x` and `y`, which makes anything radial easy. A **hash** turns a number into a value that looks random, so each streak can behave differently without any data sent from JavaScript.

## Try it

{{controls}}

**Lanes** is how many slices the circle is divided into; each slice carries one streak. **Trail** is the streak's length as a fraction of its distance from the centre.

## The code

{{code}}

## Line by line

### Polar coordinates

{{code 14-16}}

Line 14 re-centres the position on the middle of the screen, in pixels, as in Chromatic aberration but measured in pixels so the circle isn't squashed. The extra quarter pixel makes sure no pixel centre lands exactly on the centre point: there `atan` (below) has no defined answer.

Line 15 is the **radius**: the distance from the centre divided by the distance to a corner, so `0.0` in the middle and `1.0` in the corners.

`atan(y, x)` returns the angle of the vector `(x, y)` in radians, from `-π` to `π`. Dividing by `TAU` and adding `0.5` maps it to `0.0..1.0` all the way around: the **angle** coordinate, here called `around`. Together, `radius` and `around` locate any pixel.

### One streak per lane

{{code 18}}

The same trick as Pixelate's cells, applied to the angle: `floor(around * uLanes)` numbers the slices from `0` to `uLanes - 1`. Every pixel in a slice gets the same `lane`, so anything computed from it is shared by the whole slice.

{{code 9-11}}

The first function in this project besides the preamble's. GLSL functions look like C: return type, name, typed parameters. They have to be declared before they're used, which is why it sits above `main`.

`sin(n)` is smooth, but multiplied by a big number its tiny differences become large ones, and `fract` keeps only the part after the decimal point. Neighbouring lanes, `n = 3.0` and `n = 4.0`, give unrelated results between `0.0` and `1.0`. It isn't truly random; the same input always gives the same output, which is exactly what's needed: each lane keeps its own value every frame. A function like this is a **hash**.

The `highp` qualifiers matter. Pixi compiles fragment shaders at `mediump` precision by default (`preferredFragmentPrecision` in `GlProgram.js`). Desktop GPUs run that as 32-bit floats anyway, but many phones use 16-bit floats, which can't store any fraction at all from `1024` up. `sin(n) * 43758.5453` goes far past that, and `fract` would return `0.0` for every lane. `highp` asks for 32-bit floats inside the function.

{{code 19-20}}

`phase` is how far along its trip this lane's streak is, from `0.0` (centre) to `1.0` (edge). `hash(lane)` gives each lane a different starting point, so streaks don't all leave together. A second hash, with a different input, gives each lane its own speed, between `0.5` and `1.5` times **Speed**. `fract` wraps each streak back to the centre when it reaches the edge.

Squaring the phase makes the streak accelerate: it moves slowly near the centre and fast near the edge. Something flying past you at a steady speed looks like that, because its apparent distance from the centre of your view grows faster the closer it gets.

### Drawing the streak

{{code 21-23}}

`head` is the outer end of the streak. `behind` is how far this pixel is behind the head, towards the centre. `trail` is the streak's length, a fraction of the head's radius, so the streak grows as it moves out. The `0.001` keeps `trail` above zero so the division is always defined.

`step(0.0, behind)` is `1.0` only on the centre side of the head. `1.0 - behind / trail` is `1.0` at the head and falls to `0.0` one trail length behind it; `max(..., 0.0)` stops it going negative further in. Multiplied together: a line that's brightest at its outer tip and fades towards the centre.

{{code 24}}

A slice gets wider further out, so on its own every streak would be a wedge filling its slice. `fract(around * uLanes)` is the position across the slice, `0.0..1.0`, and `abs(... - 0.5)` the distance from its middle line. Keeping only the middle 20% gives a thin line that still widens a little towards the edges, as streaks should.

{{code 26}}

The streaks are added on top of `SPACE`, a nearly black blue. Adding light rather than mixing is how glows usually combine: a streak brightens whatever is under it, and where there's no streak, `glow * thin` is `0.0` and only the background is left.

## Experiments

- Set **Speed** to `0.00`. The streaks freeze, each at its own distance along its own lane: both hashes at work.
- Set **Lanes** to `4`. The four slices become obvious, along with their streaks, which are now wedges widening to well over a hundred pixels at the edges.
- Set **Trail** to `0.00`. The streaks almost vanish: only the `0.001` safety margin is left, under a pixel long. Then try `1.00`: every streak reaches all the way back to the centre.
- Set **Lanes** to `400` and **Speed** to `3.00`. A dense, frantic burst of light, and the thin lines start to break up into dotted fragments near the centre, where each slice is narrower than a pixel: aliasing again.
- While it runs, drag **Speed** quickly: every streak jumps. It's the same `uTime * speed` problem described in the Wave tutorial.

## Going further

- Colour each lane: replace `STREAK` on line 26 with `mix(vec3(1.0, 0.8, 0.6), STREAK, hash(lane + 0.25))`.
- Spin the tunnel: replace line 16 with `float around = fract(atan(p.y, p.x) / TAU + 0.5 + uTime * 0.05);`. The `fract` keeps `around` in `0.0..1.0`, so lane numbers wrap instead of growing forever.
- Fixed-length dashes: replace line 22 with `float trail = 0.02;`. Streaks no longer grow as they move out.
