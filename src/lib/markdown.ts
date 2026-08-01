import { createElement, type ReactNode } from "react";

/** Renders inline `**bold**` spans as React nodes without dangerouslySetInnerHTML — text
 * stays escaped by React, only the bold segments get wrapped in <strong>. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return createElement("strong", { key: `${keyPrefix}-${i}`, className: "text-ink" }, part.slice(2, -2));
    }
    return part;
  });
}

/** Minimal, dependency-free renderer for the article `content` field: supports `## ` headings,
 * `- ` bullet lists, and paragraphs with inline `**bold**`. Intentionally not a full CommonMark
 * implementation — the CMS only ever writes these three constructs. */
export function renderMarkdownLite(content: string): ReactNode[] {
  const blocks = content.trim().split(/\n\s*\n/);
  const nodes: ReactNode[] = [];

  blocks.forEach((block, blockIndex) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    if (lines[0].startsWith("## ")) {
      nodes.push(
        createElement(
          "h2",
          { key: `h-${blockIndex}`, className: "font-display text-xl font-bold text-ink mt-8 mb-3" },
          renderInline(lines[0].slice(3), `h-${blockIndex}`)
        )
      );
      lines.slice(1).forEach((line, i) => {
        nodes.push(
          createElement(
            "p",
            { key: `h-${blockIndex}-p-${i}`, className: "text-sm text-muted leading-relaxed mb-3" },
            renderInline(line, `h-${blockIndex}-p-${i}`)
          )
        );
      });
      return;
    }

    if (lines.every((l) => l.startsWith("- "))) {
      nodes.push(
        createElement(
          "ul",
          { key: `ul-${blockIndex}`, className: "list-disc pl-5 space-y-1.5 text-sm text-muted leading-relaxed mb-4" },
          lines.map((l, i) =>
            createElement("li", { key: `ul-${blockIndex}-${i}` }, renderInline(l.slice(2), `ul-${blockIndex}-${i}`))
          )
        )
      );
      return;
    }

    nodes.push(
      createElement(
        "p",
        { key: `p-${blockIndex}`, className: "text-sm text-muted leading-relaxed mb-4" },
        renderInline(lines.join(" "), `p-${blockIndex}`)
      )
    );
  });

  return nodes;
}

/** ~200 words/min reading time estimate for the reader page's meta row. */
export function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
