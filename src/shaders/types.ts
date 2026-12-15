import type { Filter } from "pixi.js";

export interface ShaderInstance {
  /** `null` renders the scene unfiltered. */
  filter: Filter | null;
  /** Called every frame with the seconds elapsed since the preset was selected. */
  update?: (seconds: number) => void;
}

export interface ShaderPreset {
  /** Used in the URL hash, so keep it URL-safe. */
  id: string;
  name: string;
  create: () => ShaderInstance;
}
