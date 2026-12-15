---
name: add-shader
description: Add a new shader (and its tutorial) to this project's shader list, or edit an existing shader's code or tutorial. Use whenever a task touches src/shaders/<name>/ — a new .frag, its params, or its tutorial.md.
---

# Adding a shader and its tutorial

This project exists so its owner can **learn how shaders work**. Every shader is a lesson: its code is shown verbatim next to a tutorial with live controls. Treat the tutorial as the main deliverable, not an extra.

## 1. Files

Each shader is one folder in `src/shaders/`. Copy an existing one (Wave is a good template) and rename everything.

```
src/shaders/<id>/
  <id>.frag      GLSL. The exact file that runs, and the exact file the tutorial shows.
  index.ts       ShaderPreset: id, name, fragment, tutorial, params.
  tutorial.md    Tutorial text (Markdown subset, see section 4).
```

Then add the preset to `SHADER_PRESETS` in `src/shaders/index.ts`. The list is ordered as a learning path: Brightness stays first ("start here"). Append new shaders at the end unless asked otherwise, or place them after the shaders whose concepts they build on.

`id` is used in the URL hash (`#<id>`, `#<id>/learn`): lowercase, URL-safe, same as the folder name.

## 2. The fragment shader

- `src/shaders/preamble.glsl` is prepended automatically. It declares `vTextureCoord`, `finalColor`, `uTexture`, `uInputSize`, `uOutputFrame`, `uInputClamp`, `uTime`, `screenUv()` and `sampleClamped()`. Don't redeclare them, and don't add `#version` or `precision` lines (Pixi adds those).
- WebGL only (GLSL ES 3.00). The renderer is forced to WebGL; no WGSL version is needed.
- Every uniform you add is a `uniform float uName;` declared at the top of the `.frag`, and must match one entry in `params` (same name). `uTime` is the only uniform not listed in `params`. Uniforms always start with `u` + capital letter: the code highlighter relies on it.
- A uniform also used by Pixi's vertex shader (`uInputSize`, `uOutputFrame`, `uOutputTexture`) must be `highp`, or the program fails to link. The preamble already handles the two it declares.
- Think in CSS pixels, convert at the end: `offsetPx * uInputSize.zw` (pixels → texture coordinates), `vTextureCoord * uInputSize.xy` (→ pixels). Use `screenUv()` for 0..1 across the viewport; raw `vTextureCoord` does not reach 1.0 because Pixi's textures are pooled.
- Any read at an offset position goes through `sampleClamped()`, never `texture()`.
- Colours are premultiplied alpha. Keep `color.a` as output alpha and invert/scale against `color.a`, not `1.0`.
- Toggles arrive as `0.0` / `1.0`; use them with `mix`, `step` or multiplication rather than `if`.
- No undefined behaviour: `smoothstep` needs `edge0 < edge1` (flip with `1.0 - ...`), no division by a uniform that can be `0` (set the slider `min` above zero), no `pow` with a possibly negative base.
- Keep it short (roughly 25 lines or fewer) and readable: descriptive variable names, named constants (`const float TAU = ...;`), one idea per line. The tutorial explains the code, so comments are rarely needed. Line-by-line explanations are much easier when each line does one thing.

## 3. Params (`index.ts`)

```ts
{ uniform: "uAmplitude", label: "Amplitude", kind: "slider", default: 12, min: 0, max: 40, step: 1, unit: "px" },
{ uniform: "uRadial", label: "Radial", kind: "toggle", default: 1 },
```

- Every value the learner would want to play with is a param; hard-coded magic numbers that matter to the lesson should become sliders.
- Defaults must show the effect clearly the moment the shader is selected.
- Ranges should go from "off" (or nearly) to "clearly too much", so experiments can show both extremes.
- `unit: "px"` for anything in pixels. Pick `step` deliberately: the UI shows as many decimals as the step has (`0.01` → `0.50`), and tutorial text must quote values in that same format.

## 4. Tutorial format

Only this Markdown subset is supported (parser: `src/tutorial/parse.ts`):

- `## Section` and `### Subsection` (no `#`: the shader name is already the page title)
- Paragraphs, `- ` bullet lists (no nesting, no numbered lists), `> ` notes
- Inline `` `code` ``, `**bold**`, `*italic*`
- ```` ``` ```` fenced snippets for illustrative code that isn't in the `.frag`
- Directives, alone on their line:
  - `{{controls}}` all controls, or `{{controls uName uOther}}` a subset
  - `{{code}}` the whole `.frag`, `{{code 8-10}}` or `{{code 5}}` a line range
  - `{{preamble}}`, `{{preamble 14-16}}` the shared preamble

No links, images, tables or HTML. If a tutorial doesn't use `{{preamble}}`, a collapsed copy is appended automatically.

**Line numbers are hard references.** `{{code 8-10}}` and prose like "line 9" point at the `.frag` as it is. Whenever a `.frag` changes, re-check every line reference in its tutorial. Out-of-range directives show a red error block, but shifted references fail silently.

## 5. Tutorial content

### Audience

- A developer comfortable with TypeScript and maths, new to shaders, who has read the Brightness tutorial. Explain anything not yet covered; don't re-teach what Brightness or earlier tutorials cover — point to them instead ("see the Grayscale tutorial").
- Focus on *this* shader. General GPU theory only when the shader needs it.
- Each tutorial should introduce one to three new ideas. Check the concept index below before writing, and add your row to it.

### Structure

Follow the existing tutorials:

1. `## What it does`: the effect in plain words, and the one key idea it teaches.
2. `## Try it` with `{{controls}}`, plus a sentence on any control that isn't self-explanatory.
3. `## The code` with `{{code}}`.
4. `## Line by line`: `{{code a-b}}` excerpts, each followed by an explanation. Cover every line that does work. Explain each GLSL built-in on first use (what it returns, its range), and *why* the code is written that way, not just what it does. For longer shaders, group excerpts under `###` subsections (see CRT).
5. `## Experiments`: 3–5 bullets, each a concrete action with the controls (exact values, within slider ranges, formatted as the UI shows them) and what to look for and why.
6. `## Going further`: 2–3 small edits to the `.frag`, given as code that compiles in this project.

Length: roughly 550–900 words. Brightness is the exception at about 1,600.

### Voice

- Plain, direct English, second person, short paragraphs. Match the existing spelling (British: colour, centre).
- Name controls in bold exactly as labelled (**Block size**) and code in backticks.
- Introduce terms in bold once (**dot product**), then use them consistently.
- No filler or hype ("powerful", "simply", "magic").

### Accuracy

Learners trust these pages, so every statement must be true for this project:

- Don't state Pixi behaviour from memory. Check `node_modules/pixi.js/lib` (for example `filters/FilterSystem.js` for how the filter uniforms are filled) and say only what the source shows.
- GLSL claims must match the GLSL ES 3.00 spec (undefined behaviour, implicit conversions, built-in ranges).
- Do the arithmetic behind numeric claims, using the test scene's real values. The checkerboard is HSL with `s: 75`, `l: 55` (light) or `l: 35` (dark), in `TILE_SIZE` 48 px tiles. The orbs are white circles of radius 28 px with a black outline (`src/viewport/viewport.ts`).
- Every experiment must be tried in the browser before it is written down, and must look like the text says.

## 6. Concept index

What each tutorial already teaches. Build on these, don't repeat them, and add a row for new shaders.

| Shader | Concepts introduced |
|---|---|
| Brightness | what a fragment shader is, per-pixel parallelism, uniforms, `float` vs `int`, `vec2`/`vec4`, sampling with `texture`, swizzling, `finalColor`, clamping to 0..1, the preamble, Pixi's filter pipeline, project layout |
| Grayscale | `const`, single-value vector constructors, `dot`, perceptual luma weights, `mix`, float toggles instead of `if`, `t` outside 0..1 |
| Invert | premultiplied alpha, scalar–vector arithmetic, per-channel masks with `vec3` `mix` |
| Wave | "read from elsewhere" distortion, `sin`, phase and `TAU`, `uTime`, pixels → texture coordinates with `uInputSize.zw`, `sampleClamped`, the `uTime * speed` jump |
| Chromatic aberration | re-centring coordinates to -1..1, multiple samples per pixel, cost of texture reads, distortion only visible on detail |
| Pixelate | pixel coordinates, `floor` and cell indices, sampling cell centres, `step`, `min`, branchless logic |
| CRT | remapping -1..1 → 0..1, `smoothstep` and its edge rule, `length` distance from centre, stacking multipliers, aspect-squashed distance, aliasing |
| Plasma | generators (ignoring the input), summing waves, `length` for rings, cosine palettes, aspect-ratio correction |
| Sunset sky | keyframed colours, nested `mix`, `cos` day cycle (`0 → 1 → 0`), squared gradients, working in pixels via `uOutputFrame.zw`, `exp` falloff, additive light and clamping |
| Blur | `for` loops (uniform bounds in GLSL ES 3.00), `int()` / `float()` conversion, weighted averages, Gaussian weights, box vs Gaussian, undersampling, why premultiplied alpha averages correctly |
| Warp speed | user-defined functions, polar coordinates with `atan`, angular cells, `fract`-of-`sin` hashes, `highp` vs Pixi's default `mediump` |
| Toon water | cellular (Worley/Voronoi) noise, 3 × 3 neighbour search, branchless two-smallest tracking, domain warping, hard `step` bands for toon shading |

## 7. Verify before pushing

1. `npm run check` (typecheck, lint, build).
2. Serve the build (`npm run preview`), open `#<id>` and `#<id>/learn`, and check:
   - the shader compiles: no `PixiJS Error: Could not initialize shader` in the console (GLSL errors only show at runtime, never in `npm run check`)
   - no red error blocks in the tutorial
   - every control visibly changes the image, and **Reset** restores the defaults
   - every experiment behaves as written
   - the layout works at a phone size (portrait) and on desktop
3. In this cloud environment, headless Chromium needs software WebGL:
   `chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })`.
   Ignore the "GPU stall due to ReadPixels" warnings: screenshots cause them.
