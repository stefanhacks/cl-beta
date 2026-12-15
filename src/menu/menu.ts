import "./menu.css";
import { h } from "../dom";
import type { ShaderPreset } from "../shaders/types";

interface MenuOptions {
  onSelect: (preset: ShaderPreset) => void;
  onLearn: () => void;
}

/** Scrollable list of presets plus the "Learn it" button. Arrow keys move the selection while the list has focus. */
export const createMenu = (root: HTMLElement, presets: readonly ShaderPreset[], { onSelect, onLearn }: MenuOptions) => {
  const list = h("ul", { className: "menu-list" });
  const learn = h("button", { type: "button", className: "menu-learn", textContent: "Learn it" });
  learn.addEventListener("click", onLearn);

  let selectedIndex = -1;

  const select = (id: string) => {
    const index = presets.findIndex((preset) => preset.id === id);
    if (index === -1 || index === selectedIndex) {
      return;
    }

    buttons[selectedIndex]?.setAttribute("aria-pressed", "false");
    selectedIndex = index;
    const button = buttons[index];
    button.setAttribute("aria-pressed", "true");
    button.scrollIntoView({ block: "nearest" });
    onSelect(presets[index]);
  };

  const buttons = presets.map((preset) => {
    const button = h("button", { type: "button", textContent: preset.name });
    button.addEventListener("click", () => select(preset.id));
    list.appendChild(h("li", {}, button));
    return button;
  });

  list.addEventListener("keydown", (event) => {
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) {
      return;
    }

    event.preventDefault();
    const next = (selectedIndex + step + presets.length) % presets.length;
    select(presets[next].id);
    buttons[next].focus();
  });

  const element = h("div", { className: "menu" }, list, h("div", { className: "menu-footer" }, learn));
  root.appendChild(element);

  return {
    select,
    setVisible: (visible: boolean) => {
      element.hidden = !visible;
    },
    focusLearn: () => learn.focus({ preventScroll: true }),
  };
};
