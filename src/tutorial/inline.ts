const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/;

/** Renders `code`, **bold** and *italic* as DOM nodes. Everything else stays plain text. */
export const renderInline = (text: string): Node[] =>
  text.split(INLINE).filter(Boolean).map((part) => {
    if (part.startsWith("`")) {
      const code = document.createElement("code");
      code.textContent = part.slice(1, -1);
      return code;
    }

    if (part.startsWith("**")) {
      const strong = document.createElement("strong");
      strong.textContent = part.slice(2, -2);
      return strong;
    }

    if (part.startsWith("*") && part.length > 2) {
      const em = document.createElement("em");
      em.textContent = part.slice(1, -1);
      return em;
    }

    return document.createTextNode(part);
  });
