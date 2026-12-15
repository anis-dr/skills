// Remark plugin for fenced code, build time only. Renders each fence to HTML:
//   ```d2    -> <figure class="diagram" id> with "Figure N" (numbered by plugins/figures.ts) and the italic paragraph
//               after it as <figcaption>; a missing caption, or one that is a sentence rather than a name, fails.
//               A figure with a key (d2-legend, see plugins/d2.ts) or a read fence gets a hydrated <DiagramTools>
//               after its figcaption.
//   ```read #fig:<name> -> nothing; its lines `ids: One short sentence.` become the figure's read steps, each id a
//               d2 id or edge (`model -> check`) of that figure. It may sit anywhere in the document.
//   ```diff  -> Pierre diff; a git diff with 2+ files becomes the hydrated <DiffIsland>; `split` in the meta splits it
//   a Shiki language or `pseudo` -> Pierre file view;  anything else -> <pre data-lang>
//   `::: files` (a div of 2+ fences, each with a unique path) -> the hydrated <FilesIsland>: a @pierre/trees file
//               tree of the paths beside the selected file's Pierre view, each file prerendered with its path header
// It also marks the document interactive (metadata.interactive, read by src/routes/+page.ts) when it holds an island,
// or when a .svx document has a <script> or a component, and imports the islands it uses into the document's one
// <script>.
import { preloadFile, preloadFileDiff } from "@pierre/diffs/ssr";
import { getFiletypeFromFileName, getSharedHighlighter, type SupportedLanguages } from "@pierre/diffs";
import darkTheme from "@pierre/theme/themes/pierre-dark.json" with { type: "json" };
import lightTheme from "@pierre/theme/themes/pierre-light.json" with { type: "json" };
import { themeToTreeStyles } from "@pierre/trees";
import { preloadFileTree, serializeFileTreeSsrPayload } from "@pierre/trees/ssr";
import { fileURLToPath } from "node:url";
import { normalizeTheme } from "shiki/core";
import { SKIP, visit } from "unist-util-visit";
import { diffOptions, insetCSS, parseFiles, registerThemes } from "../src/lib/pierre.ts";
import { treeOptions } from "../src/lib/tree.ts";
import type { File, Node } from "./blocks.ts";
import { box, decode } from "./blocks.ts";
import { d2, edgeKey } from "./d2.ts";
import type { FigureNode } from "./figures.ts";
import { esc, fail } from "./fail.ts";
import { asPatch, fenceWords, hasHeaders, isLang } from "./fence.ts";

// Languages the islands re-highlight in the browser; vite.config.js turns them into the client's `shiki/langs`.
export const islandLangs = new Set<string>();

// Rendered HTML only exists on the server: `import.meta.env.SSR` is a build-time constant, so the client bundle gets
// a placeholder (Svelte hydration keeps the server DOM; it only needs a non-empty value) and drops the string.
const ssrOnly = (s: string) => `{@html import.meta.env.SSR ? ${JSON.stringify(s)} : "·"}`;
const html = (value: string): Node => ({ type: "html", value });
// A static render drops Pierre's 16 kB icon sprite when nothing in it uses an icon; an island keeps it for re-renders.
const shadow = (h: string, island = false) =>
  `<diffs-container><template shadowrootmode="open">${island || h.includes("<use") ? h : h.replace(/<svg data-icon-sprite[\s\S]*?<\/svg>\s*/, "")}</template></diffs-container>`;

// A `::: files` tree in the colours of the Pierre theme the code uses: each --trees-theme-* variable as
// light-dark(light, dark), so it follows the page scheme. --files-code-bg fills the code pane under a short file.
const [light, dark] = [lightTheme, darkTheme].map((t) => normalizeTheme(t as never));
const [lightTree, darkTree] = [light!, dark!].map((t) => themeToTreeStyles(t as never));
const TREE_STYLE = [
  ...Object.keys(lightTree!).filter((k) => k.startsWith("--trees-theme-")).map((k) => `${k}:light-dark(${lightTree![k]},${darkTree![k]})`),
  `--files-code-bg:light-dark(${light!.bg},${dark!.bg})`,
].join(";");
// Fence languages that are not a file's code.
const NOT_FILES = ["diff", "d2", "read", "math"];

// A read step is one short sentence.
const STEP_WORDS = 20;

// `render` resolves to undefined for a fence that renders nothing (```read).
type Job = { node: Node; parent: Node; caption?: Node; render: Promise<Node | undefined> };
type Read = { at: number; steps: { line: number; ids: string[]; text: string }[] };

// The ```read fences, by figure id (`fig-<name>`), checked against the document's figure labels.
function readFences(tree: Node, name: string): Map<string, Read> {
  const figures = new Set<string>();
  const reads = new Map<string, Read>();
  visit(tree as never, "code", (node: FigureNode) => {
    const at = node.position?.start.line ?? 1;
    if (node.lang === "d2" && node.figure !== undefined) figures.add(node.figure.id);
    if (node.lang !== "read") return;
    const label = /^#fig:([A-Za-z0-9_-]+)$/.exec((node.meta ?? "").trim())?.[1];
    if (label === undefined) fail(name, at, "read fence has no figure label; write ```read #fig:<name> for the figure it walks through");
    const seen = reads.get(`fig-${label}`);
    if (seen !== undefined) fail(name, at, `figure "#fig:${label}" already has a read fence at line ${seen.at}`);
    const steps = decode(node.value ?? "").split("\n").flatMap((l, i) => {
      const line = at + 1 + i;
      if (l.trim() === "") return [];
      const colon = l.indexOf(": ");
      if (colon < 0) fail(name, line, 'read step is not "ids: One short sentence."');
      const ids = l.slice(0, colon).split(",").map((id) => id.trim());
      if (ids.some((id) => id === "")) fail(name, line, "read step has an empty id; separate d2 ids with commas");
      const text = l.slice(colon + 2).trim();
      if (text.split(/\s+/).length > STEP_WORDS || /[.!?]\s+\S/.test(text)) {
        fail(name, line, `read step is more than one short sentence; keep it to one sentence of at most ${STEP_WORDS} words`);
      }
      return [{ line, ids, text }];
    });
    if (steps.length === 0) fail(name, at, "read fence has no steps");
    reads.set(`fig-${label}`, { at, steps });
  });
  for (const [id, read] of reads) if (!figures.has(id)) fail(name, read.at, `read fence names unknown figure "#${id.replace("-", ":")}"`);
  return reads;
}

// The languages a markdown fence borrows: YAML for its frontmatter and those of the fences written inside it, such as
// the ```ts in a ````markdown example. Shiki's markdown grammar highlights those parts only when their language is
// already loaded, and every fence renders at once, so whether they came out highlighted hung on which render loaded
// the language first. Loading them before any render makes the output the same on every build.
const MARKDOWN = new Set(["markdown", "md", "mdx"]);
function embeddedLangs(tree: Node): SupportedLanguages[] {
  const langs = new Set<SupportedLanguages>();
  visit(tree as never, "code", (node: Node) => {
    if (!MARKDOWN.has(node.lang ?? "")) return;
    langs.add("yaml");
    for (const [, lang] of (node.value ?? "").matchAll(/^[ \t]*(?:`{3,}|~{3,})[ \t]*([\w+#-]+)/gm)) {
      if (lang !== undefined && isLang(lang) && lang !== "text" && lang !== "pseudo") langs.add(lang as SupportedLanguages);
    }
  });
  return [...langs];
}

export const fences = () => async (tree: Node, file: File) => {
  await registerThemes();
  const embedded = embeddedLangs(tree);
  if (embedded.length > 0) await getSharedHighlighter({ themes: [], langs: embedded });
  const name = file.filename;
  const jobs: Job[] = [];
  let hasMath = false;
  // The island components the document uses, imported into its <script>.
  const islands = new Set<"DiffIsland" | "DiagramTools" | "FilesIsland">();
  const reads = readFences(tree, name);
  let trees = 0;
  let anonDiagrams = 0;

  // `::: files`: two or more code fences, each with a unique file path, and nothing else.
  async function files(div: Node): Promise<Node> {
    const at = div.position?.start.line ?? 1;
    const seen = new Map<string, number>();
    const items = (div.children ?? []).map((node) => {
      const line = node.position?.start.line ?? at;
      if (node.type !== "code") fail(name, line, '"::: files" holds only code fences, each with a file path');
      const lang = node.lang ?? "";
      if (NOT_FILES.includes(lang)) fail(name, line, `a \`\`\`${lang} fence is not a file; "::: files" holds code fences, each with a file path`);
      const { path, lang: fileLang } = fenceWords(`${lang} ${node.meta ?? ""}`);
      if (path === undefined) fail(name, line, 'a fence in "::: files" needs a file path after its language, e.g. ```ts src/agent.ts');
      const first = seen.get(path);
      if (first !== undefined) fail(name, line, `"${path}" is already a file of this "::: files" (line ${first})`);
      seen.set(path, line);
      return { path, lang: fileLang ?? "text", contents: decode(node.value ?? "") };
    });
    if (items.length < 2) fail(name, at, `"::: files" holds ${items.length} file${items.length === 1 ? "" : "s"}; it needs two or more, else write a plain code fence`);
    // Long lines run on, as in an editor, and each file scrolls sideways in Pierre's own scroller.
    const htmls = await Promise.all(
      items.map(async ({ path, lang, contents }) => shadow((await preloadFile({ file: { name: path, contents, lang }, options: { overflow: "scroll", unsafeCSS: insetCSS } })).prerenderedHTML)),
    );
    const paths = items.map((f) => f.path);
    const id = `file-tree-${++trees}`;
    const treeHtml = serializeFileTreeSsrPayload(preloadFileTree(treeOptions(id, paths)));
    // The longest file sets the frame's one height (style.css), so switching files never moves the page.
    const lines = Math.max(...items.map((f) => f.contents.replace(/\n$/, "").split("\n").length));
    const style = `${TREE_STYLE};--files-lines:${lines}`;
    islands.add("FilesIsland");
    return html(`<FilesIsland id={${JSON.stringify(id)}} paths={${JSON.stringify(paths)}} style={${JSON.stringify(style)}} tree={import.meta.env.SSR ? ${JSON.stringify(treeHtml)} : ""} htmls={import.meta.env.SSR ? ${JSON.stringify(htmls)} : []} />`);
  }

  async function diff(node: Node, at: number): Promise<Node> {
    const value = node.value ?? "";
    const m = fenceWords(node.meta ?? undefined);
    const headers = hasHeaders(value);
    if (!headers && m.lang === undefined) {
      fail(name, at, "```diff without file headers needs a language or a file path, e.g. ```diff ts or ```diff apps/sapio/agent.ts");
    }
    const patch = asPatch(value, m.path);
    let files: ReturnType<typeof parseFiles> = [];
    try {
      files = parseFiles(patch, m.lang);
    } catch (error) {
      fail(name, at, `diff does not parse: ${error instanceof Error ? error.message : String(error)}`);
    }
    const island = (patch.match(/^diff --git /gm) ?? []).length > 1;
    const htmls = await Promise.all(
      files.map(async (fileDiff) => shadow((await preloadFileDiff({ fileDiff, options: diffOptions(m.split ? "split" : "unified", !headers && m.path === undefined) })).prerenderedHTML, island)),
    );
    if (!island) return html(`<div class="diff">${ssrOnly(htmls.join(""))}</div>`);
    islands.add("DiffIsland");
    for (const f of files) islandLangs.add(m.lang ?? f.lang ?? getFiletypeFromFileName(f.name));
    return html(`<DiffIsland patch={${JSON.stringify(patch)}} lang={${JSON.stringify(m.lang)}} htmls={import.meta.env.SSR ? ${JSON.stringify(htmls)} : []} />`);
  }

  visit(tree as never, (node: Node, index: number | undefined, parent: Node | undefined) => {
    if (parent === undefined || index === undefined) return;
    if (node.type === "div-files") {
      jobs.push({ node, parent, render: files(node) });
      return SKIP;
    }
    if (node.type === "math" || node.type === "inlineMath") hasMath = true;
    if (node.type !== "code") return;
    node.value = decode(node.value ?? "");
    const at = node.position?.start.line ?? 1;
    const lang = node.lang ?? "";
    if (lang === "math") {
      node.type = "math";
      hasMath = true;
    } else if (lang === "d2") {
      // Optional caption: an italic-only paragraph immediately after the closing fence.
      const next = parent.children?.[index + 1];
      const em = next?.type === "paragraph" && next.children?.length === 1 && next.children[0]?.type === "emphasis" ? next.children[0] : undefined;
      const fig = (node as FigureNode).figure;
      const id = fig?.id ?? `d2-${++anonDiagrams}`;
      const { svg, legend, ids } = d2(node.value ?? "", name, at, id);
      // Each read id is a d2 id or an edge as written in d2 (`a -> b` matches every a -> b edge).
      const steps = fig === undefined ? [] : (reads.get(id)?.steps ?? []).map((step) => ({
        text: step.text,
        targets: [...new Set(step.ids.flatMap((d2id) => {
          const edge = /^(.*?)\s*(<->|->|<-|--)\s*(.*)$/.exec(d2id);
          const tokens = ids.get(edge === null ? d2id : edgeKey(edge[1]!, edge[2]!, edge[3]!));
          return tokens ?? fail(name, step.line, `"${d2id}" is not in figure "#${id.replace("-", ":")}"`);
        }))],
      }));
      const children: Node[] = [html(ssrOnly(svg))];
      if (fig !== undefined || em !== undefined) {
        const capChildren: Node[] = [
          ...(fig === undefined ? [] : [html(`<span class="fig-num">Figure ${fig.n}</span>${em === undefined ? "" : " "}`)]),
          ...(em?.children ?? []),
        ];
        children.push(box("figcaption", "figcaption", [], capChildren));
      }
      if (legend.length > 0 || steps.length > 0) {
        islands.add("DiagramTools");
        children.push(html(`<DiagramTools legend={${JSON.stringify(legend)}} steps={${JSON.stringify(steps)}} />`));
      }
      const figure = box("figure", "figure", ["diagram"], children);
      if (fig !== undefined) figure.data!.hProperties = { ...figure.data!.hProperties, id };
      jobs.push({ node, parent, caption: em === undefined ? undefined : next, render: Promise.resolve(figure) });
    } else if (lang === "read") {
      jobs.push({ node, parent, render: Promise.resolve(undefined) });
    } else if (lang === "diff") {
      jobs.push({ node, parent, render: diff(node, at) });
    } else if (isLang(lang)) {
      const render = preloadFile({ file: { name: `code.${lang}`, contents: node.value ?? "", lang }, options: { overflow: "wrap", disableFileHeader: true, unsafeCSS: insetCSS } });
      jobs.push({ node, parent, render: render.then((r) => html(ssrOnly(shadow(r.prerenderedHTML)))) });
    } else {
      jobs.push({ node, parent, render: Promise.resolve(html(`<pre data-lang="${esc(lang)}"><code>${esc(node.value ?? "")}</code></pre>`)) });
    }
  });
  for (const job of jobs) {
    const replacement = await job.render;
    const siblings = job.parent.children ?? [];
    const at = siblings.indexOf(job.node);
    const count = job.caption === undefined ? 1 : 2;
    if (replacement === undefined) siblings.splice(at, count);
    else siblings.splice(at, count, replacement);
  }

  const svx = name.endsWith(".svx");
  let svelte = false;
  visit(tree as never, "html", (node: Node) => {
    if (/<script\b|<[A-Z]|\bon[a-z]+\s*=\s*\{|\bbind:/.test(node.value ?? "")) svelte = true;
  });
  (file.data.fm ??= {}).interactive = islands.size > 0 || (svx && svelte);
  if (islands.size === 0 && !hasMath) return;
  // An absolute path: the document may live anywhere, outside this app's `#lib` import map.
  const imports = [
    ...(hasMath ? ['import "katex/dist/katex.min.css";'] : []),
    ...[...islands].map((c) => `import ${c} from ${JSON.stringify(fileURLToPath(new URL(`../src/lib/${c}.svelte`, import.meta.url)))};`),
  ].join("\n");
  const script = tree.children?.find((n) => n.type === "html" && /^<script(?![^>]*\bcontext=)[^>]*>/.test(n.value ?? ""));
  if (script === undefined) tree.children?.unshift(html(`<script>${imports}</script>`));
  else script.value = (script.value ?? "").replace(/^<script[^>]*>/, (open) => `${open}\n${imports}`);
};
