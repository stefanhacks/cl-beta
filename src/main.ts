import "./style.css";
import { Application } from "pixi.js";
import { createMenu } from "./menu/menu";
import { SHADER_PRESETS } from "./shaders";
import type { ShaderInstance, ShaderPreset } from "./shaders/types";
import { createTutorialView } from "./tutorial/tutorialView";
import { createViewport } from "./viewport/viewport";

const MAX_RESOLUTION = 2;
const LEARN_SUFFIX = "/learn";

const getElement = (id: string) => {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing #${id} in index.html`);
  }
  return element;
};

const appElement = getElement("app");
const panelElement = getElement("panel");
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
// `resizeTo` only listens to window resizes; the panel also resizes the viewport when the tutorial opens.
new ResizeObserver(() => app.queueResize()).observe(viewportElement);

const viewport = createViewport(app);

let active: { preset: ShaderPreset; instance: ShaderInstance } | null = null;
let learning = false;

const updateHash = () => {
  if (active) {
    history.replaceState(null, "", `#${active.preset.id}${learning ? LEARN_SUFFIX : ""}`);
  }
};

const setLearning = (value: boolean) => {
  if (!active || value === learning) {
    return;
  }

  learning = value;
  appElement.classList.toggle("is-learning", learning);
  menu.setVisible(!learning);

  if (learning) {
    tutorial.show(active.preset, active.instance);
  } else {
    tutorial.hide();
    menu.focusLearn();
  }
  updateHash();
};

const tutorial = createTutorialView(panelElement, () => setLearning(false));

const menu = createMenu(panelElement, SHADER_PRESETS, {
  onSelect: (preset) => {
    active = { preset, instance: viewport.setShader(preset) };
    if (learning) {
      tutorial.show(preset, active.instance);
    }
    updateHash();
  },
  onLearn: () => setLearning(true),
});

/** `#<preset-id>` selects a preset, `#<preset-id>/learn` also opens its tutorial. */
const applyHash = () => {
  const hash = location.hash.slice(1);
  const wantsLearn = hash.endsWith(LEARN_SUFFIX);
  const id = wantsLearn ? hash.slice(0, -LEARN_SUFFIX.length) : hash;

  menu.select(SHADER_PRESETS.some((preset) => preset.id === id) ? id : SHADER_PRESETS[0].id);
  setLearning(wantsLearn);
};

window.addEventListener("hashchange", applyHash);
applyHash();
