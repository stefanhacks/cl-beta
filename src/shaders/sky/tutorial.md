## What it does

A generator, like Plasma: it ignores the scene and paints a sky that slowly goes through a day. Blue at noon, orange and purple as the sun sinks to the horizon, dark blue at night, and back again.

The key idea is **keyframed colour**. A few fixed palettes (day, sunset, night) are written as constants, and a single number that changes over time decides how far between them the sky is. Games use this pattern for day–night cycles, damage flashes, weather and anything else that fades between looks.

## Try it

{{controls}}

**Speed** is in whole days per second: at `0.030`, one full cycle takes about 33 seconds. **Time of day** shifts where in the cycle the sky is: `0.00` is noon, `0.25` sunset, `0.50` midnight, `0.75` sunrise. Set **Speed** to `0.000` to scrub through the day by hand.

## The code

{{code}}

## Line by line

### The palettes

{{code 6-11}}

Each moment of the day is two colours: one for the top of the sky and one for the horizon. The horizon is always lighter or warmer, because looking towards it you look through much more air, which scatters more light.

### Where in the day

{{code 15-16}}

`cycle` counts days: it grows by **Speed** every second, starting from **Time of day**.

Line 16 turns it into `dusk`, which goes `0.0 → 1.0 → 0.0` once per day: `0.0` at noon, `1.0` at midnight. `cos` gives `1.0` at the start of each turn of `TAU`, so `0.5 - 0.5 * cos(...)` starts at `0.0` and climbs to `1.0` half a turn later. It's the remap from the CRT tutorial, flipped. Because it goes back down smoothly, there's no jump from night to day: the sun rises again. `cycle` itself keeps growing forever, but `cos` doesn't care how many turns came before.

{{code 17-18}}

Two fade amounts, each `0.0..1.0`. `toSunset` fades in while `dusk` goes from `0.2` to `0.5`; `toNight` while it goes from `0.55` to `0.85`. Below `0.2` the sky stays fully blue, which keeps the afternoon from turning orange too early. The small gap between the two ranges lets the sunset colours hold for a moment before night starts.

### Blending

{{code 20-21}}

A **nested `mix`**: the inner one blends day towards sunset, and the outer one blends that result towards night. At noon both fades are `0.0` and the result is the day colour; at the peak of sunset `toSunset` is `1.0` and `toNight` still `0.0`; at midnight the outer `mix` returns the night colour whatever the inner one gave. Each new keyframe adds one more layer.

{{code 22}}

The gradient from top to horizon, as in Grayscale's `mix`, but with `uv.y * uv.y` instead of `uv.y`. Squaring a `0..1` value keeps it small for longer: `0.5` becomes `0.25`. So the top colour covers most of the screen and the horizon colour gathers near the bottom, as it does in a real sky.

### The sun

{{code 24-25}}

`px` is the position in pixels, using the filtered area's size, `uOutputFrame.zw`. Working in pixels keeps the sun round on any screen shape. The sun sits in the middle horizontally and moves down with `dusk`: near the top at noon, through the horizon (the bottom of the screen) when `dusk` is about `0.56`, and well below it by midnight. Its `y` keeps growing past `1.0`, so it simply moves off-screen.

{{code 26}}

`exp(v)` is *e* raised to the power `v`. With `v` the negative distance from the sun divided by **Sun size**, `glow` is `1.0` at the sun's centre and drops by a factor of about 2.7 every **Sun size** pixels further out: bright in the middle, with a soft haze that fades but never quite reaches zero. This is an **exponential falloff**.

{{code 27-28}}

The sun goes from pale yellow to orange over the same fade as the sky. It's *added* to the sky rather than mixed in, since it's light shining on top. Near the centre, the sum goes above `1.0`; the output is clamped to `0..1`, so the middle of the sun burns out to its brightest colour, as the sun does in a photo.

## Experiments

- Set **Speed** to `0.000` and drag **Time of day** slowly from `0.00` to `0.50`. You'll pass through each keyframe in turn. The centre of the sun dips below the horizon at about `0.27`.
- Compare **Time of day** `0.25` and `0.75`. They look identical: `cos` is symmetrical, so this sunrise is the sunset played backwards.
- At **Time of day** `0.25`, set **Sun size** to `120` px. The glow covers the lower half of the screen and its centre burns out to pale yellow: the clamping at work.
- Set **Speed** to `0.200`. A whole day takes 5 seconds, and you can watch the nested blend move through all three palettes.

## Going further

- Let the sun set to one side: replace `0.5` on line 25 with `mix(0.3, 0.7, dusk)`.
- Give the sun a solid disc inside its glow: after line 26, add `glow = max(glow, 1.0 - smoothstep(0.3 * uSunSize - 1.0, 0.3 * uSunSize + 1.0, length(px - sun)));`.
- Longer nights: on line 16, wrap the right-hand side in `pow(..., 0.6)`. `dusk` now rises faster and stays near `1.0` longer. The base is never negative, so `pow` is safe here.
