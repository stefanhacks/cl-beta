## What it does

A generator, like Plasma: it ignores the scene and paints a blue sky, darker at the top and paler towards the horizon, with a cartoon cloud drifting across it.

The key idea is how the cloud is drawn. There's no image and no list of pixels to fill. Instead, each pixel asks one question: "how far am I from the edge of the shape?" A function that answers it is a **distance function**, and combining a few simple ones builds a complex shape. Most 2D shapes in shader-drawn UIs, icons and effects are built this way.

## Try it

{{controls}}

**Cloud height** places the cloud's centre, from `0.00` (top of the screen) to `1.00` (bottom). **Softness** is how wide, in pixels, the blend between cloud and sky is.

## The code

{{code}}

## Line by line

### The sky

{{code 15-17}}

`px` is the pixel's position in CSS pixels across the viewport, using the filtered area's size, `uOutputFrame.zw`. Working in pixels keeps the cloud round on any screen shape: Plasma's stretched blobs came from working in `0..1` on both axes.

Line 17 is the whole sky: a `mix` from `ZENITH` (deep blue) to `HORIZON` (pale blue), driven by `uv.y`. Since `uv.y` is `0.0` at the top and `1.0` at the bottom, the colour fades down the screen. Real skies do the same, because looking towards the horizon you look through much more air.

### Moving the cloud

{{code 19-22}}

`mod(a, b)` is the remainder of `a / b`. GLSL defines it as `a - b * floor(a / b)`, so for a positive `b` it always lands in `0.0` up to (not including) `b`, even when `a` is negative. As `uTime * uWind` grows, `x` climbs to the end of the range and then jumps back to the start: the cloud wraps around.

The range, `travel`, is the screen width plus `4.0 * uCloudSize`, and line 21 subtracts `2.0 * uCloudSize`. That puts the wrap point off-screen on both sides. The cloud reaches `1.8` sizes left of its centre and `1.6` right of it (see the circles below), so a margin of `2.0` sizes hides the jump. `start` places the cloud in the middle of the screen when the shader starts.

A negative **Wind** works too, thanks to that definition of `mod`: the cloud drifts left and wraps to the right edge.

### The shape

{{code 10-12}}

The first function in this project besides the preamble's. GLSL functions look like C: return type, name, typed parameters. They have to be declared before they're used, which is why it sits above `main`.

`circle` returns a **signed distance**: negative inside the circle, `0.0` exactly on its edge, positive outside, in the same units as its inputs (pixels here). `length(point - centre)` is the distance to the centre; subtracting the radius moves zero onto the edge.

{{code 24-27}}

The cloud is three circles: a big one in the middle and two smaller ones lower down on each side, all scaled by `uCloudSize`.

`min` of two distances is the **union** of the shapes. A pixel is inside the result (negative) if it's inside either circle, and the distance to the combined edge is the smaller of the two.

`max` is the **intersection**: inside only if inside both. Line 27 intersects the cloud with a half-plane. `px.y - bottom` is negative above the line `y = bottom` and positive below it, so everything below it is cut off. That gives the flat base cartoon clouds usually have. Note that `y` grows downwards here.

### Colouring it

{{code 29-30}}

`smoothstep(-uSoftness, uSoftness, d)` goes from `0.0` just inside the edge to `1.0` just outside, over `2 * uSoftness` pixels. `1.0 - ...` flips it so `cover` is `1.0` inside the cloud. The edges stay in that order (`-uSoftness` below `uSoftness`) because **Softness** can't go below `0.5`; at `0.0` both edges would be equal, which `smoothstep` doesn't allow.

Why blend at all? A hard `step(d, 0.0)` makes every edge pixel either sky or cloud, and curved edges turn into visible stair-steps. Blending across a pixel or two is a cheap form of **anti-aliasing**, and it's only possible because the distance function tells each pixel how close the edge is.

The output alpha is `1.0`: the sky covers everything.

## Experiments

- Set **Softness** to `40.0` px. The edge blend is now 80 px wide and the cloud turns into a soft, misty blob. Distance functions make blur-like edges almost free.
- Set **Wind** to `-300` px/s and watch the cloud cross from right to left, leave the screen and come back on the other side.
- Set **Cloud height** to `0.00`. The centre sits on the top edge; only the lower part and the flat base are visible.
- Set **Cloud size** to `200` px and **Wind** to `0` px/s. The cloud stops in the middle, large enough to see where the three circles meet: the joins are sharp corners, a typical sign of `min`.

## Going further

- Remove the flat base: delete line 27. The bottom becomes three round bumps.
- Add a fourth puff on top: `d = min(d, circle(px, centre + vec2(0.4, -0.6) * uCloudSize, 0.6 * uCloudSize));` after line 26.
- Shade the underside: replace `CLOUD` on line 30 with `mix(CLOUD, vec3(0.8, 0.85, 0.95), smoothstep(centre.y - uCloudSize, centre.y + uCloudSize, px.y))`.
