## What it does

Flat, cartoon-style water: two shades of blue crossed by a web of wavy white foam lines that slowly drift and reshape, the kind of water seen in cel-shaded games.

The pattern is **cellular noise** (also called Worley or Voronoi noise). Scatter points over the screen, and colour each pixel by its distance to the nearest ones. Foam goes where a pixel is almost equally close to its two nearest points: the borders between their regions. The effect also uses three ideas from earlier tutorials together: cells from Pixelate, loops from Blur and hashes from Warp speed.

## Try it

{{controls}}

**Cell size** is the spacing between points, in pixels. **Foam** is how thick the foam lines are. **Wobble** bends the whole pattern so the lines are wavy instead of straight.

## The code

{{code}}

## Line by line

### Cells and points

{{code 17-19}}

Line 17 measures the position in cells: pixels divided by **Cell size**, so `p = (3.4, 1.2)` is in the fourth column and second row of cells. Line 19 gets that cell's index with `floor`, as in Pixelate.

Line 18 bends the space before anything else happens: `p.yx` swaps the components, so the horizontal shift depends on `y` and the vertical one on `x`. It's the "watery wobble" from the Wave tutorial's Going further, applied to the pattern's coordinates instead of to a texture read. Shifting the coordinates a generator reads is called **domain warping**. The pattern itself is untouched; it's just drawn on curved space.

{{code 11-14}}

A 2D version of Warp speed's hash: two `dot` products with arbitrary constants turn a cell index into two numbers, and `sin` with `fract` scrambles them into two values between `0.0` and `1.0`. Each cell gets its own pair, the same every frame. It's `highp` for the reason given in the Warp speed tutorial.

{{code 25-26}}

Each cell owns one point. `neighbour + 0.5` is the cell's centre, and the point swings around it by up to `0.35` cells on each axis, so it never leaves its cell. Both axes use the same `sin` speed but a different, hashed starting phase, so each point traces its own ellipse. **Speed** sets how fast they move.

### Finding the nearest points

{{code 20-21}}

The two smallest distances found so far, started at `9.0`, more than any distance in the search below can be.

{{code 23-24}}

The nearest point could be in a neighbouring cell, so the loops check the 3 × 3 block around this pixel's cell: nine points, nine distances. Because points stay inside their cells, the two nearest are almost always in that block. Checking every point on screen would give the same picture at many times the cost.

{{code 27-29}}

`nearest` and `second` keep the two smallest distances without any `if`:

- If `d` is a new closest, `min(second, d)` is `d` and `max(nearest, d)` is the old `nearest`, which moves down to second place. Line 29 then stores `d` as the closest.
- Otherwise `d` is at least `nearest`, so line 28 keeps the smaller of `second` and `d`, and line 29 leaves `nearest` alone.

Line 28 has to run before line 29, while `nearest` still holds the old value.

### Colouring

{{code 33}}

`second - nearest` is `0.0` where a pixel is equally close to two points, which is exactly the border between their regions, and grows towards each point. So `edge` works like a distance from the borders. It isn't exactly one: it's stretched or squeezed depending on how far apart the two points are.

{{code 34-35}}

`step(edge, uFoam)` is `1.0` wherever `edge` is at most **Foam**, so it picks out a band along every border. Line 34 does the same with three times the width to switch from `DEEP` to `SHALLOW`, giving each foam line a lighter halo. Line 35 paints the foam on top.

Using `step` instead of `smoothstep` is a choice here, not a shortcut: flat colour bands with hard edges are what makes it look like toon shading. The price is jagged edges up close, the aliasing from the CRT tutorial.

## Experiments

- Set **Wobble** to `0.00`. The borders become straight lines, and the pattern looks like cracked tiles: a plain Voronoi diagram. The wavy look comes entirely from line 18.
- Set **Foam** to `0.00`. The foam and halo disappear, since `edge` is almost never exactly `0.0`. Then try `0.30`: most of the screen turns white, leaving only blue pools around each point.
- Set **Speed** to `0.00`. The points stop, but the pattern still sways, because **Wobble** moves with `uTime` too.
- Set **Cell size** to `40` px for choppy water, or `300` px for a few large, slow swells.
- Watch for spots where two points drift close together: the foam between them swells into a white patch. `edge` can never be larger than the distance between those two points, so everything near them reads as border.

## Going further

- Show the cells instead of their borders: replace line 35 with `finalColor = vec4(vec3(nearest), 1.0);`. Dark near each point, bright far from them: the raw distance field.
- Soft foam: replace `step(edge, uFoam)` on line 35 with `1.0 - smoothstep(0.0, uFoam + 0.01, edge)`. The `+ 0.01` keeps the edges apart when **Foam** is `0.00`.
- Shimmer: make the foam pulse by replacing `uFoam` on line 35 with `uFoam * (0.8 + 0.2 * sin(uTime * 2.0))`.
