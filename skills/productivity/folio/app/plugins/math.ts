// Register with mdsvex's remark parser so Markdown never consumes TeX escapes, subscripts or braces.
// Code, links, raw HTML attributes and Svelte scripts keep their own tokenizers.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { visit } from "unist-util-visit";
import { typeset } from "../src/lib/components/ui/equation/render.ts";
import type { File, Node } from "./blocks.ts";
import { fail } from "./fail.ts";

type Eat = {
  (source: string): (node: Node) => void;
  now(): { line: number };
  file: File;
};
type Parser = {
  inlineMethods: string[];
  inlineTokenizers: Record<string, unknown>;
  blockMethods: string[];
  blockTokenizers: Record<string, unknown>;
  interruptParagraph: string[][];
};

function inline(eat: Eat, source: string) {
  if (source.startsWith("\\$")) return eat("\\$")({ type: "text", value: "$" });
  if (source.startsWith("\\(")) {
    const pair = /^\\\(((?:\\[^\n)]|[^\\\n`])*)\\\)/.exec(source);
    if (!pair) return;
    return eat(pair[0])({ type: "inlineMath", value: pair[1] });
  }
  // A closing dollar must touch the expression and cannot start a price, as in "$5 to $10".
  if (!source.startsWith("$") || !source[1] || /[\s$]/.test(source[1])) return;
  for (let i = 1; i < source.length && source[i] !== "\n"; i++) {
    if (source[i] === "`") return;
    if (source[i] === "\\") {
      if (source[i + 1] === "\n") return;
      i++;
    } else if (source[i] === "$") {
      if (/\s/.test(source[i - 1]!) || /\d/.test(source[i + 1] ?? "")) return;
      return eat(source.slice(0, i + 1))({ type: "inlineMath", value: source.slice(1, i) });
    }
  }
}
// The built-in escape tokenizer already locates backslashes.
inline.locator = (source: string, from: number) => source.indexOf("$", from);

function display(eat: Eat, source: string, silent: boolean) {
  const opener = /^ {0,3}(\$\$|\\\[)/.exec(source)?.[1];
  if (!opener) return;
  if (silent) return true;
  const block = opener === "$$" ? /^ {0,3}\$\$([\s\S]*?)\$\$[ \t]*(?=\n|$)/ : /^ {0,3}\\\[([\s\S]*?)\\\][ \t]*(?=\n|$)/;
  const match = block.exec(source);
  if (!match) fail(eat.file.filename, eat.now().line, "unclosed display equation, expected " + (opener === "$$" ? "$$" : "\\]"));
  return eat(match[0])({ type: "math", value: match[1] });
}

export function math(this: { Parser: { prototype: Parser } }) {
  const parser = this.Parser.prototype;
  parser.inlineTokenizers = { ...parser.inlineTokenizers, inlineMath: inline };
  parser.inlineMethods = ["inlineMath", ...parser.inlineMethods];
  parser.blockTokenizers = { ...parser.blockTokenizers, math: display };
  parser.blockMethods = ["math", ...parser.blockMethods];
  parser.interruptParagraph = [["math"], ...parser.interruptParagraph];

  // Keep TeX as the text of a heading until page.ts has built the title and contents.
  return (tree: Node, file: File) => {
    visit(tree as never, ["math", "inlineMath"], (node: Node) => {
      try {
        const markup = typeset(node.value ?? "", node.type === "math");
        node.type = "html";
        node.value = `{@html ${JSON.stringify(markup)}}`;
      } catch (error) {
        fail(file.filename, node.position?.start.line, error instanceof Error ? error.message : String(error));
      }
    });
  };
}

// WOFF2 alone covers the same faces. Force Vite to embed even the large fonts in the offline page.
export function mathStyles(path: string) {
  const license = readFileSync(join(dirname(path), "..", "LICENSE"), "utf8");
  const styles = readFileSync(path, "utf8").replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,
    'src:url("$1?inline") format("woff2")');
  return `/*! ${license} */\n${styles}
    .katex { letter-spacing: normal; }
    .katex-display { overflow-x: auto; padding-block: .25em; }
    .katex-display > .katex { width: max-content; min-width: 100%; }
  `;
}
