import "./tutorial.css";
import { h } from "../dom";
import { preamble } from "../shaders/createShader";
import type { ShaderInstance, ShaderPreset } from "../shaders/types";
import { countLines, renderCodeBlock } from "./codeBlock";
import { renderControls, type ControlsBlock } from "./controls";
import { renderInline } from "./inline";
import { parseTutorial, type TutorialBlock } from "./parse";

const errorBlock = (text: string) => h("p", { className: "tutorial-error", textContent: text });

const renderBlocks = (preset: ShaderPreset, instance: ShaderInstance) => {
  const controlBlocks: ControlsBlock[] = [];
  const syncAll = () => controlBlocks.forEach((block) => block.sync());

  const render = (block: TutorialBlock): HTMLElement => {
    switch (block.type) {
    case "heading":
      return h(block.level === 2 ? "h3" : "h4", {}, ...renderInline(block.text));
    case "paragraph":
      return h("p", {}, ...renderInline(block.text));
    case "list":
      return h("ul", {}, ...block.items.map((item) => h("li", {}, ...renderInline(item))));
    case "note":
      return h("aside", { className: "tutorial-note" }, ...renderInline(block.text));
    case "snippet":
      return renderCodeBlock(block.code, { numbered: false });
    case "code": {
      const source = block.source === "shader" ? preset.fragment : preamble;
      const lines = countLines(source);
      if (block.range && (block.range[0] < 1 || block.range[1] > lines || block.range[0] > block.range[1])) {
        return errorBlock(`Line range ${block.range.join("-")} is outside the ${lines}-line ${block.source}`);
      }
      const caption = block.source === "shader" ? `${preset.id}.frag` : "preamble.glsl";
      return renderCodeBlock(source, { range: block.range, caption });
    }
    case "controls": {
      const params = block.uniforms
        ? preset.params.filter((param) => block.uniforms?.includes(param.uniform))
        : preset.params;
      const missing = block.uniforms?.filter((uniform) => !params.some((param) => param.uniform === uniform));
      if (missing?.length) {
        return errorBlock(`Unknown uniforms in {{controls}}: ${missing.join(", ")}`);
      }
      const controls = renderControls(params, instance, syncAll);
      controlBlocks.push(controls);
      return controls.element;
    }
    case "error":
      return errorBlock(block.text);
    }
  };

  const blocks = parseTutorial(preset.tutorial);
  const elements = blocks.map(render);

  if (!blocks.some((block) => block.type === "code" && block.source === "preamble")) {
    elements.push(h(
      "details",
      { className: "tutorial-preamble" },
      h("summary", { textContent: "Shared preamble (added to the top of every shader)" }),
      renderCodeBlock(preamble, { caption: "preamble.glsl" }),
    ));
  }

  return elements;
};

/** The "learn it" view: replaces the menu with the selected preset's tutorial. */
export const createTutorialView = (root: HTMLElement, onClose: () => void) => {
  const title = h("h2", { className: "tutorial-title" });
  const close = h("button", { type: "button", className: "tutorial-close", textContent: "×" });
  close.setAttribute("aria-label", "Close tutorial");
  close.addEventListener("click", onClose);

  const body = h("div", { className: "tutorial-body" });
  const element = h(
    "section",
    { className: "tutorial", hidden: true },
    h(
      "header",
      { className: "tutorial-header" },
      h("span", { className: "tutorial-kicker", textContent: "Learn" }),
      title,
      close,
    ),
    body,
  );
  element.setAttribute("aria-label", "Shader tutorial");
  root.appendChild(element);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !element.hidden) {
      onClose();
    }
  });

  return {
    show: (preset: ShaderPreset, instance: ShaderInstance) => {
      title.textContent = preset.name;
      body.replaceChildren(...renderBlocks(preset, instance));
      element.hidden = false;
      element.scrollTop = 0;
      close.focus({ preventScroll: true });
    },
    hide: () => {
      element.hidden = true;
      body.replaceChildren();
    },
  };
};
