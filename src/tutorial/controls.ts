import { h } from "../dom";
import type { ShaderInstance, ShaderParam } from "../shaders/types";

const decimalsOf = (step: number) => (String(step).split(".")[1] ?? "").length;

const formatValue = (param: ShaderParam, value: number) =>
  param.kind === "slider" ? `${value.toFixed(decimalsOf(param.step))}${param.unit ? ` ${param.unit}` : ""}` : "";

export interface ControlsBlock {
  element: HTMLElement;
  /** Re-reads values from the shader, e.g. after another block changed a shared uniform. */
  sync: () => void;
}

/** Sliders and toggles bound to the shader's uniforms. `onChange` fires after any value is written. */
export const renderControls = (
  params: readonly ShaderParam[],
  instance: ShaderInstance,
  onChange: () => void,
): ControlsBlock => {
  const syncers: (() => void)[] = [];

  const rows = params.map((param) => {
    if (param.kind === "toggle") {
      const input = h("input", { type: "checkbox" });
      input.addEventListener("change", () => {
        instance.setParam(param.uniform, input.checked ? 1 : 0);
        onChange();
      });
      syncers.push(() => {
        input.checked = instance.getParam(param.uniform) >= 0.5;
      });
      return h("label", { className: "control control-toggle" }, input, h("span", { textContent: param.label }));
    }

    const input = h("input", {
      type: "range",
      min: String(param.min),
      max: String(param.max),
      step: String(param.step),
    });
    const output = h("output");
    input.addEventListener("input", () => {
      instance.setParam(param.uniform, Number(input.value));
      onChange();
    });
    syncers.push(() => {
      const value = instance.getParam(param.uniform);
      input.value = String(value);
      output.textContent = formatValue(param, value);
    });
    return h("label", { className: "control" }, h("span", { textContent: param.label }), input, output);
  });

  const reset = h("button", { type: "button", className: "controls-reset", textContent: "Reset" });
  reset.addEventListener("click", () => {
    params.forEach((param) => instance.setParam(param.uniform, param.default));
    onChange();
  });

  const sync = () => syncers.forEach((syncRow) => syncRow());
  sync();

  return { element: h("div", { className: "controls" }, ...rows, reset), sync };
};
