## What it does

Inverting flips every colour to its opposite: black becomes white, red becomes cyan, blue becomes yellow. The controls let you invert each channel separately, which makes it easier to see that "inverting a colour" is really three independent operations.

## Try it

{{controls}}

## The code

{{code}}

## Line by line

{{code 1-4}}

One slider for strength, and a toggle per channel. Toggles arrive as `1.0` (on) or `0.0` (off).

{{code 7-8}}

For a channel in the `0.0` to `1.0` range, the opposite is `1.0 - value`. So why does line 8 subtract from `color.a` instead of `1.0`?

The answer is **premultiplied alpha**. Pixi stores colours with red, green and blue already multiplied by alpha. A half-transparent white isn't stored as `(1, 1, 1, 0.5)` but as `(0.5, 0.5, 0.5, 0.5)`. It makes blending cheaper and avoids dark fringes around edges, and most engines do it. The catch: the most a channel can hold is no longer `1.0`, it's `color.a`. Inverting against `color.a` keeps fully transparent pixels transparent (`0 - 0 = 0`) instead of turning them into a solid white halo.

Our test scene is fully opaque, so here `color.a` is always `1.0` and you won't see a difference. It's still the right habit for any filter that could end up on a sprite with transparency.

Also notice `color.a - color.rgb`: a single float minus a `vec3`. GLSL applies it to each component, and the result is a `vec3`.

{{code 9-10}}

This is the trick that makes per-channel control cheap. `vec3(uRed, uGreen, uBlue)` builds a **mask**: a `vec3` with `1.0` for each channel to invert and `0.0` for the rest. Multiplying by `uAmount` scales the whole mask.

Then `mix` with a `vec3` as its third argument blends each channel by its own amount. With only **Red** on and amount `1.00`, the mask is `(1, 0, 0)`: red is fully inverted, green and blue are untouched. No `if` needed, and all three channels are handled in one operation.

## Experiments

- Untick all three channels. Nothing happens, whatever the amount: the mask is zero.
- Leave only **Red** on. The red squares turn very dark, because their high red is now low. The cyan squares turn almost white, because cyan is "everything except red", and now red is high too.
- Set **Amount** to `0.50` with all channels on. Every colour lands on the same flat gray: halfway between any value and its opposite is always `0.5`.
- Turn on only **Green** and **Blue**. That's the same as inverting everything, then inverting red back.

## Going further

- Invert only the bright areas: compute a brightness with `dot(color.rgb, vec3(0.299, 0.587, 0.114))` (see the Grayscale tutorial) and multiply the mask by it.
- Invert half the screen: `step(0.5, screenUv().x)` is `0.0` on the left half and `1.0` on the right. Multiply the mask by it. Then replace `0.5` with `0.5 + 0.4 * sin(uTime)` to make the split move.
