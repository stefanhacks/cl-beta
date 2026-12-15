/**
 * Parses the Markdown subset used by `tutorial.md` files. Supported:
 * - `## Heading`, `### Subheading`
 * - Paragraphs (consecutive lines, separated by blank lines)
 * - `- ` list items (indented lines continue the item)
 * - `> ` notes
 * - ``` fenced snippets (GLSL, highlighted, without line numbers)
 * - Inline `code`, **bold** and *italic* (rendered by `inline.ts`)
 * - Directives on their own line:
 *   - `{{controls}}` all of the preset's controls, or `{{controls uName uOther}}` a subset
 *   - `{{code}}` the preset's fragment, or `{{code 8-10}}` a line range of it
 *   - `{{preamble}}` / `{{preamble 13-16}}` the same for the shared preamble
 */
export type TutorialBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "note"; text: string }
  | { type: "snippet"; code: string }
  | { type: "code"; source: "shader" | "preamble"; range?: [number, number] }
  | { type: "controls"; uniforms?: string[] }
  | { type: "error"; text: string };

const HEADING = /^(#{2,3})\s+(.*)$/;
const DIRECTIVE = /^\{\{(\w+)(?:\s+(.*?))?\}\}$/;
const RANGE = /^(\d+)(?:-(\d+))?$/;

const parseDirective = (name: string, args: string): TutorialBlock => {
  if (name === "controls") {
    return { type: "controls", uniforms: args ? args.split(/\s+/) : undefined };
  }

  if (name === "code" || name === "preamble") {
    const source = name === "code" ? "shader" : "preamble";
    if (!args) {
      return { type: "code", source };
    }

    const match = RANGE.exec(args);
    if (!match) {
      return { type: "error", text: `Invalid line range "${args}" in {{${name}}}` };
    }

    const from = Number(match[1]);
    return { type: "code", source, range: [from, match[2] ? Number(match[2]) : from] };
  }

  return { type: "error", text: `Unknown directive {{${name}}}` };
};

export const parseTutorial = (source: string): TutorialBlock[] => {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: TutorialBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      paragraph = [];
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      flushParagraph();
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      flushParagraph();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      blocks.push({ type: "snippet", code: code.join("\n") });
      i++;
      continue;
    }

    const heading = HEADING.exec(trimmed);
    const directive = DIRECTIVE.exec(trimmed);

    if (heading || directive) {
      flushParagraph();
      if (heading) {
        blocks.push({ type: "heading", level: heading[1].length === 2 ? 2 : 3, text: heading[2] });
      } else if (directive) {
        blocks.push(parseDirective(directive[1], directive[2] ?? ""));
      }
      i++;
      continue;
    }

    if (trimmed.startsWith("- ")) {
      flushParagraph();
      const items: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        const item = lines[i];
        if (item.trim().startsWith("- ")) {
          items.push(item.trim().slice(2));
        } else if (/^\s/.test(item) && items.length > 0) {
          items[items.length - 1] += ` ${item.trim()}`;
        } else {
          break;
        }
        i++;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      const note: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        note.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "note", text: note.join(" ") });
      continue;
    }

    paragraph.push(trimmed);
    i++;
  }

  flushParagraph();
  return blocks;
};
