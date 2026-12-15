import { h } from "../dom";

const TYPES = new Set(["void", "bool", "int", "float", "vec2", "vec3", "vec4", "mat2", "mat3", "mat4", "sampler2D"]);
const KEYWORDS = new Set([
  "uniform", "in", "out", "const", "return", "if", "else", "for", "highp", "mediump", "lowp",
]);
const BUILTINS = new Set([
  "texture", "sin", "cos", "tan", "abs", "min", "max", "clamp", "mix", "step", "smoothstep",
  "floor", "fract", "mod", "dot", "length", "distance", "normalize", "pow", "sqrt",
]);

const TOKEN = /(\/\/.*$)|(\b\d+\.?\d*\b|\.\d+\b)|([A-Za-z_]\w*)/g;

const classify = (word: string): string | null => {
  if (TYPES.has(word)) {
    return "tok-type";
  }
  if (KEYWORDS.has(word)) {
    return "tok-keyword";
  }
  if (BUILTINS.has(word)) {
    return "tok-builtin";
  }
  // This project's convention: uniforms are `uName`, so they stand out as the values coming from outside.
  if (/^u[A-Z]/.test(word)) {
    return "tok-uniform";
  }
  return null;
};

/** Minimal GLSL highlighter: comments, numbers, types, keywords, built-in functions and uniforms. */
const highlightLine = (line: string): Node[] => {
  const nodes: Node[] = [];
  let last = 0;

  for (const match of line.matchAll(TOKEN)) {
    const [text, comment, number, word] = match;
    const className = comment ? "tok-comment" : number ? "tok-number" : word ? classify(word) : null;
    if (!className) {
      continue;
    }

    nodes.push(document.createTextNode(line.slice(last, match.index)));
    nodes.push(h("span", { className, textContent: text }));
    last = match.index + text.length;
  }

  nodes.push(document.createTextNode(line.slice(last)));
  return nodes;
};

interface CodeBlockOptions {
  /** 1-based, inclusive. Line numbers keep matching the full source. */
  range?: [number, number];
  numbered?: boolean;
  caption?: string;
}

export const renderCodeBlock = (source: string, { range, numbered = true, caption }: CodeBlockOptions = {}) => {
  const lines = source.replace(/\s+$/, "").split("\n");
  const [from, to] = range ?? [1, lines.length];

  const code = h("code");
  lines.slice(from - 1, to).forEach((line, index) => {
    const row = h("span", { className: "code-line" }, ...highlightLine(line), "\n");
    if (numbered) {
      row.dataset.line = String(from + index);
    }
    code.append(row);
  });

  const pre = h("pre", { className: numbered ? "code numbered" : "code" }, code);
  return caption ? h("figure", { className: "code-figure" }, h("figcaption", { textContent: caption }), pre) : pre;
};

/** Number of lines in a source, for validating `{{code a-b}}` ranges. */
export const countLines = (source: string) => source.replace(/\s+$/, "").split("\n").length;
