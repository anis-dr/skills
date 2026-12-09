// Remark plugin for the house dialect inside the body: wraps the `::: steps`, `card`, `files` and `footer` divs that
// plugins/divs.ts marked (plugins/fences.ts renders `files`), turns `::: steps` lists into numbered steps, GitHub alerts
// into callouts and `status:` code spans into pills, and puts every table in a scrolling frame.
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { markers } from "./divs.ts";
import { esc, fail } from "./fail.ts";

export type Node = {
  type: string;
  value?: string;
  depth?: number;
  ordered?: boolean;
  spread?: boolean;
  lang?: string | null;
  meta?: string | null;
  children?: Node[];
  position?: { start: { line: number } };
  data?: { hName?: string; hProperties?: Record<string, unknown> };
};
export type File = { filename: string; data: { fm?: Record<string, unknown> } };

// An element the Markdown-to-HTML step renders from `data.hName`; its unknown type keeps tight lists from unwrapping it.
export const box = (type: string, hName: string, className: string[], children: Node[]): Node => ({
  type,
  data: { hName, hProperties: className.length === 0 ? {} : { className } },
  children,
});

export const PILLS: Record<string, string> = {
  built: "Built",
  gap: "Gap",
  partly: "Partly",
  none: "Not started",
  done: "Done",
  here: "We are here",
};
// mdsvex stores code spans and fences with `{`, `}`, `<` and `>` already as entities (and `&` as is).
// ponytail: so a literal `&lt;` typed in code also reads as `<`; keep the source text if that ever matters.
export const decode = (s: string) =>
  s.replace(/&#123;/g, "{").replace(/&#125;/g, "}").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// `status:<kind>` or `status:<kind> Custom label` -> <span class="pill kind">label</span>; undefined if not a known pill.
export function pill(code: string): string | undefined {
  const m = /^status:(\S*)(.*)$/s.exec(decode(code));
  if (m === null) return undefined;
  const kind = m[1] ?? "";
  const label = PILLS[kind];
  if (label === undefined) return undefined;
  return `<span class="pill ${kind}">${esc((m[2] ?? "").trim() || label)}</span>`;
}

const DIV_TAGS: Record<string, [hName: string, className: string]> = {
  steps: ["div", "steps"],
  card: ["div", "card"],
  files: ["div", "files"],
  footer: ["footer", "doc-footer"],
};

const codes = (nodes: Node[], skipLists = false): string[] =>
  nodes.flatMap((n) =>
    n.type === "inlineCode" ? [decode(n.value ?? "")] : skipLists && n.type === "list" ? [] : codes(n.children ?? []),
  );

// One step: done/here from its own pills, and a bold first line as the step title.
function step(item: Node): void {
  const own = codes(item.children ?? [], true);
  const state = own.some((c) => /^status:here\b/.test(c)) ? "here" : own.some((c) => /^status:done\b/.test(c)) ? "done" : "";
  if (state !== "") item.data = { hProperties: { className: [state] } };
  const first = item.children?.[0];
  if (first?.type !== "paragraph" || first.children?.[0]?.type !== "strong") return;
  const title: Node[] = [];
  const body: Node[] = [];
  let into = title;
  for (const n of first.children) {
    const nl = into === title && n.type === "text" ? (n.value ?? "").indexOf("\n") : -1;
    if (nl < 0) {
      into.push(n);
      continue;
    }
    title.push({ ...n, value: (n.value ?? "").slice(0, nl) });
    body.push({ ...n, value: (n.value ?? "").slice(nl + 1) });
    into = body;
  }
  item.children?.splice(0, 1, box("stepTitle", "p", ["step-title"], title), ...(body.length > 0 ? [box("stepBody", "p", [], body)] : []));
}

// A step title that opens with its own label ("A. ", "2) ") gives the step its marker: the label leaves the title and
// stands in the number column, so a list the prose calls "fix A" does not read "1 A.". Every step of a list or none.
const LABEL = /^([A-Za-z]|\d{1,3})[.)]\s+/;
function labelText(item: Node): Node | undefined {
  const first = item.children?.[0];
  const strong = first?.type === "paragraph" ? first.children?.[0] : undefined;
  const text = strong?.type === "strong" ? strong.children?.[0] : undefined;
  return text?.type === "text" && LABEL.test(text.value ?? "") ? text : undefined;
}

function label(item: Node, text: Node): void {
  const m = LABEL.exec(text.value ?? "");
  if (m === null) return;
  text.value = (text.value ?? "").slice(m[0].length);
  item.children?.unshift(box("stepLabel", "span", ["step-label"], [{ type: "text", value: m[1] ?? "" }]));
  const className = (item.data?.hProperties?.className as string[] | undefined) ?? [];
  item.data = { ...item.data, hProperties: { ...item.data?.hProperties, className: [...className, "labelled"] } };
}

function steps(div: Node, file: string, line: number | undefined): void {
  const lists = (div.children ?? []).filter((n) => n.type === "list" && n.ordered === true);
  if (lists.length === 0) fail(file, line, '"::: steps" needs a numbered list');
  const here = codes(div.children ?? []).filter((c) => /^status:here\b/.test(c)).length;
  if (here > 1) fail(file, line, `"::: steps" has ${here} "here" pills; at most one step can be current`);
  for (const list of lists) {
    // Loose, so the title and body paragraphs keep their <p>.
    list.spread = true;
    const items = list.children ?? [];
    const texts = items.map(labelText);
    const labelled = texts.length > 0 && texts.every((t) => t !== undefined);
    items.forEach((item, i) => {
      step(item);
      const text = texts[i];
      if (labelled && text !== undefined) label(item, text);
    });
  }
}

// Markdown tables need a header row, so a label/value list is written with empty header cells. Rebuilds such a table as
// tbody rows whose first cell is a row header (th scope="row"): the Markdown-to-HTML step would turn the first row into
// a thead, an empty tinted strip. The new node types keep that step from treating the rows as table rows (it names
// cells by their index among their siblings).
const dropHead = (table: Node) => {
  const align = (table as Node & { align?: (string | null)[] }).align ?? [];
  const rows = (table.children ?? []).slice(1).map((row) =>
    box("headlessRow", "tr", [], (row.children ?? []).map((cell, i) => {
      const hProperties: Record<string, unknown> = i === 0 ? { scope: "row" } : {};
      if (align[i]) hProperties.align = align[i];
      return { type: "headlessCell", data: { hName: i === 0 ? "th" : "td", hProperties }, children: cell.children ?? [] };
    })),
  );
  table.type = "headlessTable";
  table.data = { hName: "table" };
  table.children = [box("headlessBody", "tbody", [], rows)];
};

export const blocks = () => (tree: Node, file: File) => {
  const name = file.filename;
  const body: Node[] = [];
  let open: Node | undefined;
  const marks = markers.get(name);
  for (const node of tree.children ?? []) {
    const kind = node.type === "thematicBreak" ? marks?.get(node.position?.start.line ?? 0) : undefined;
    if (kind === undefined) {
      (open?.children ?? body).push(node);
    } else if (kind === "") {
      open = undefined;
    } else {
      const [hName, className] = DIV_TAGS[kind] ?? ["div", kind];
      open = box(`div-${kind}`, hName, [className], []);
      // Line numbers for build errors: steps and files check their content (here and in plugins/fences.ts).
      if (kind === "steps" || kind === "files") open.position = node.position;
      body.push(open);
    }
  }
  tree.children = body;
  for (const div of body) if (div.type === "div-steps") steps(div, name, div.position?.start.line);

  visit(tree as never, (node: Node, index: number | undefined, parent: Node | undefined) => {
    if (parent === undefined || index === undefined) return;
    if (node.type === "blockquote") {
      // mdsvex's parser reads `[!NOTE]` as a shortcut link reference, followed by the rest of the line.
      const para = node.children?.[0];
      const [marker, rest] = para?.type === "paragraph" ? (para.children ?? []) : [];
      const m = marker?.type === "linkReference" ? /^!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)$/i.exec(toString(marker as never)) : null;
      if (m === null || m === undefined || para === undefined || (rest !== undefined && !/^[ \t]*(?:\n|$)/.test(rest.value ?? "x"))) return;
      const kind = (m[1] ?? "").toLowerCase();
      para.children?.shift();
      if (rest !== undefined) rest.value = (rest.value ?? "").replace(/^[ \t]*\n?/, "");
      if (rest?.value === "") para.children?.shift();
      if (para.children?.length === 0) node.children?.shift();
      node.data = { hName: "aside", hProperties: { className: ["callout", `callout-${kind}`] } };
      node.children?.unshift(box("calloutLabel", "p", ["callout-label"], [{ type: "text", value: `${kind[0]?.toUpperCase()}${kind.slice(1)}` }]));
    } else if (node.type === "inlineCode") {
      const html = pill(node.value ?? "");
      if (html !== undefined) parent.children?.splice(index, 1, { type: "html", value: html });
      // Code that opens a paragraph or cell hangs by its padding (code.lead in style.css).
      else if (index === 0 && (parent.type === "paragraph" || parent.type === "tableCell" || parent.type === "headlessCell")) node.data = { hProperties: { className: ["lead"] } };
    } else if (node.type === "table") {
      if (node.children?.[0]?.children?.every((cell) => toString(cell as never).trim() === "")) dropHead(node);
      parent.children?.splice(index, 1, box("tableWrap", "div", ["table-wrap"], [node]));
      return index + 1; // past the frame; the table's own cells are still visited
    }
    return undefined;
  });
};
