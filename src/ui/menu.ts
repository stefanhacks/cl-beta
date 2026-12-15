import type { ShaderPreset } from "../shaders/types";

/** Scrollable list of presets. Arrow keys move the selection while the list has focus. */
export const createMenu = (
  root: HTMLElement,
  presets: readonly ShaderPreset[],
  onSelect: (preset: ShaderPreset) => void,
) => {
  const list = document.createElement("ul");
  list.className = "menu-list";

  const buttons = presets.map((preset) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = preset.name;
    button.addEventListener("click", () => select(preset.id));

    const item = document.createElement("li");
    item.appendChild(button);
    list.appendChild(item);
    return button;
  });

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
    history.replaceState(null, "", `#${id}`);
    onSelect(presets[index]);
  };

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

  root.appendChild(list);

  return { select };
};
