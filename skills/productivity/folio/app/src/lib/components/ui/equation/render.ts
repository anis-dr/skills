import { renderToString } from "katex";

// Shared by the Markdown compiler and reactive equations. Only the latter ship the renderer.
export function typeset(tex: string, displayMode: boolean) {
  if (!tex.trim()) throw new Error("Empty equation");
  return renderToString(tex, { displayMode, output: "htmlAndMathml", trust: false, maxSize: 20 });
}
