## What it does

Grayscale removes the colour and keeps only how light or dark each pixel is. It's a good second shader because it introduces two of the most used tools in GLSL: `dot` and `mix`.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

{{code 1-5}}

Two uniforms, written by the controls above. `uPerceptual` is a toggle: the checkbox sends `1.0` when ticked and `0.0` when not. GLSL does have a `bool` type, but passing on/off as a float lets us blend with it, as you'll see on line 9.

Lines 4 and 5 are **constants**: values fixed when the shader is compiled. `vec3(1.0 / 3.0)` is shorthand: building a `vec3` from a single number repeats it in all three slots, giving `vec3(0.333, 0.333, 0.333)`.

{{code 8}}

As in every filter: read the scene's colour at this pixel.

{{code 9-10}}

This is the heart of it. To turn a colour into a single gray value, we add up red, green and blue, each multiplied by a weight. `dot` does exactly that in one call:

```
dot(color.rgb, weights) == color.r * weights.r + color.g * weights.g + color.b * weights.b
```

`dot` is the **dot product**, and it's everywhere in shaders. Whenever you see "multiply pairwise, then add up", reach for it.

Which weights? The obvious choice is equal thirds: a plain average. But our eyes are much more sensitive to green than to blue, so pure green looks far brighter than pure blue at the same value. `LUMA_WEIGHTS` (`0.299`, `0.587`, `0.114`) are the classic weights from television standards, chosen to match how bright we *perceive* each channel. They add up to `1.0`, so white stays white.

Line 9 picks between the two sets with `mix`:

```
mix(a, b, t) == a * (1.0 - t) + b * t
```

At `t = 0.0` you get `a`, at `t = 1.0` you get `b`, and anything in between is a blend. That's why a float toggle is handy: `mix` with `0.0` or `1.0` acts as an if/else, without an actual `if`. GPUs can run `if` statements, but blending like this is the common idiom, and it means the toggle could become a slider later, giving a smooth transition for free.

{{code 11-12}}

`vec3(gray)` turns the single gray value back into a colour with equal red, green and blue, which is what a gray is. Then `mix` again, this time blending from the original colour towards gray by `uAmount`. At `1.0` the image is fully gray; at `0.5` the colours are half faded.

`mix` works on whole vectors: each channel is blended separately, with the same `t`.

## Experiments

- Untick **Perceptual weights** and watch the blue columns. With equal weights, blue becomes a medium gray, brighter than it looks in colour. With perceptual weights it's correctly dark.
- Compare the yellow and blue columns with the checkbox on and off. In colour, yellow looks much lighter than blue. Only the perceptual mode keeps that difference.
- Set **Amount** to around `0.30`. Partly desaturated images are a common "muted" or "faded" look in games.

## Going further

- Tint the result: replace `vec3(gray)` with `gray * vec3(1.0, 0.9, 0.7)` for a sepia look.
- Use `mix(vec3(gray), color.rgb, 2.0)`. A `t` beyond `1.0` keeps going *past* the original colour, which boosts saturation instead of removing it. `mix` doesn't clamp `t`.
