import "./style.css";
import { Application } from "pixi.js";
import { SHADER_PRESETS } from "./shaders/presets";
import { createMenu } from "./ui/menu";
import { createViewport } from "./ui/viewport";

const MAX_RESOLUTION = 2;

const getElement = (id: string) => {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing #${id} in index.html`);
  }
  return element;
};

const viewportElement = getElement("viewport");
const app = new Application();

await app.init({
  // Presets are GLSL only, so keep the WebGL renderer even where WebGPU is available.
  preference: "webgl",
  resizeTo: viewportElement,
  background: "#1e1e1e",
  resolution: Math.min(window.devicePixelRatio, MAX_RESOLUTION),
  autoDensity: true,
});

viewportElement.appendChild(app.canvas);

const viewport = createViewport(app);
const menu = createMenu(getElement("menu"), SHADER_PRESETS, viewport.setShader);

const selectFromHash = () => {
  const id = location.hash.slice(1);
  menu.select(SHADER_PRESETS.some((preset) => preset.id === id) ? id : SHADER_PRESETS[0].id);
};

window.addEventListener("hashchange", selectFromHash);
selectFromHash();
