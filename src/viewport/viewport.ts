import { Application, Color, Container, Graphics } from "pixi.js";
import { createShader } from "../shaders/createShader";
import type { ShaderInstance, ShaderPreset } from "../shaders/types";

const TILE_SIZE = 48;
const ORB_COUNT = 6;
const ORB_RADIUS = 28;

/** Test scene the selected shader is applied to: a hue grid for colour, moving orbs for motion. */
export const createViewport = (app: Application) => {
  const scene = new Container();
  // Filter the whole viewport, not just the scene's bounds. `app.screen` is resized in place.
  scene.filterArea = app.screen;
  app.stage.addChild(scene);

  const grid = new Graphics();
  const orbs = new Container();
  scene.addChild(grid, orbs);

  for (let i = 0; i < ORB_COUNT; i++) {
    orbs.addChild(new Graphics().circle(0, 0, ORB_RADIUS).fill(0xffffff).stroke({ width: 4, color: 0x000000 }));
  }

  const drawGrid = (width: number, height: number) => {
    grid.clear();
    const cols = Math.ceil(width / TILE_SIZE);
    const rows = Math.ceil(height / TILE_SIZE);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const hue = (col / cols) * 360;
        const lightness = (row + col) % 2 === 0 ? 55 : 35;
        grid.rect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE)
          .fill(new Color({ h: hue, s: 75, l: lightness }));
      }
    }
  };

  let current: ShaderInstance | null = null;
  let elapsed = 0;

  const setShader = (preset: ShaderPreset): ShaderInstance => {
    current?.filter.destroy();
    current = createShader(preset);
    scene.filters = [current.filter];
    elapsed = 0;
    return current;
  };

  app.ticker.add((ticker) => {
    elapsed += ticker.deltaMS / 1000;
    current?.update(elapsed);

    const { width, height } = app.screen;
    const radius = Math.min(width, height) * 0.3;
    orbs.children.forEach((orb, i) => {
      const angle = elapsed * 0.6 + (i / ORB_COUNT) * Math.PI * 2;
      orb.position.set(width / 2 + Math.cos(angle) * radius, height / 2 + Math.sin(angle) * radius);
    });
  });

  app.renderer.on("resize", drawGrid);
  drawGrid(app.screen.width, app.screen.height);

  return { setShader };
};
