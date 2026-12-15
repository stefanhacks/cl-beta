# cl-beta

Browser game client built with Vite, TypeScript and Pixi.js (the only runtime dependency).

## Requirements

Node 22 (see `.nvmrc`).

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build into `dist` |
| `npm run preview` | Serve the `dist` build locally |
| `npm run typecheck` | `tsc` |
| `npm run lint` | ESLint |
| `npm run check` | Typecheck, lint and build, in that order |

## Project structure

A shader playground: pick a shader from the menu to see it on a test scene, then "Learn it" for a tutorial with live controls.

```
src/
  main.ts              wiring: Pixi app, menu <-> tutorial, URL hash (#wave, #wave/learn)
  shaders/
    index.ts           menu order
    types.ts           ShaderPreset / ShaderParam / ShaderInstance
    createShader.ts    preset -> Pixi filter with uniforms
    preamble.glsl      prepended to every shader
    <name>/            one folder per shader
      <name>.frag      GLSL, shown verbatim in the tutorial
      index.ts         name and params (each param = uniform + control)
      tutorial.md      tutorial text, Markdown subset (see src/tutorial/parse.ts)
  viewport/            test scene the filter is applied to
  menu/                shader list and "Learn it" button
  tutorial/            tutorial parser, renderer, code highlighting and controls
```

To add a shader, copy a shader folder, rename it, and add it to `src/shaders/index.ts`. Tutorials reference code by line number (`{{code 8-10}}`), so update them when a `.frag` changes; out-of-range lines show an error in the tutorial.

## Deploys

The template itself isn't deployed. Each project made from it gets its own Netlify site named after its repository, which builds `main` and every PR (`netlify.toml`); branch deploys are off:

- Production (`main`): `https://<repo>.netlify.app`
- PR preview: `https://deploy-preview-<pr-number>--<repo>.netlify.app`

## License

[Unlicense](LICENSE) (public domain).
