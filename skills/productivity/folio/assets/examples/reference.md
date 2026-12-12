---
date: 2026-10-16
toc: true
---

# Folio syntax reference

Use these files to look up individual features. [status.md](status.md) shows stat cards and pills, [design.md](design.md) combines diagrams and citations, [how-to.md](how-to.md) uses numbered steps, and [interactive.svx](interactive.svx) binds Svelte controls to a simulation. For finished pieces, see [Introducing Undo Send](../showcase/undo-send.html) and [Why retries collide](../showcase/why-retries-collide.html).

## Command

```bash
bun skills/productivity/folio/scripts/build.ts path/to/doc.md
```

The build writes `path/to/doc.html` beside the source and prints `wrote <path> (<bytes> bytes, <n> of them script)`. A `.svx` document builds the same way. On any problem it prints `build: <file>:<line>: <message>` to stderr and exits with code 1 [@build]. It needs Bun. Documents with D2 fences also need the `d2` CLI with the TALA layout plugin. The first run installs the dependencies of the SvelteKit app in `app/`. [@fig:build] shows how the source becomes the page.

```d2 #fig:build
doc: "doc.md or doc.svx" {class: part}
plugins: "app/plugins" {class: part}
d2: "d2 with TALA" {class: provider}
pierre: "Pierre" {class: provider}
kit: "SvelteKit prerender" {class: part}
html: "doc.html" {class: part}

doc -> plugins: "one source\npass, then mdsvex"
plugins -> d2: "each d2 fence"
plugins -> pierre: "each diff and\ncode fence"
plugins -> kit: "one Svelte page"
kit -> html: "one file, CSS\nand scripts inlined"
```

*From source file to page*

The plugins render every diagram and code block at build time, so the page that SvelteKit prerenders already holds their HTML. The build is one `vite build` of the app in `app/`, with the document as its only page. It runs where the document lives, so a `.svx` document can import a component next to it. It leaves nothing beside the document except the `.html`.

## Frontmatter

Frontmatter is optional YAML between two `---` lines at the top of the file. With a Markdown title, Folio puts a neutral mark at the top left and the theme switch at the right. Set the creation date once, in the source. Rebuilding leaves it alone.

```md
---
date: 2026-10-16
---

# Moving the last two endpoints to v2
```

To customize the mark, add `logo: ./mark.svg` to the frontmatter. The builder embeds the image in the HTML. Use a mark that reads on both light and dark surfaces. Add `brand: Example` to put a name beside it. Use `logo: false` for text alone or to leave the left side empty. The mark is decorative, so include the name in `brand` when it identifies the publisher.

| Field | Value | Default | Renders as |
|---|---|---|---|
| `title` | Plain text | First `#` heading | `<title>` fallback when the page uses a custom header instead of a Markdown `#` heading |
| `date` | Calendar date in `YYYY-MM-DD` form | None | A single `<time>` beside the theme switch, e.g. 16 Oct 2026 |
| `logo` | SVG, PNG, WebP or JPEG path relative to the source, or `false` | Neutral mark | An embedded image or no mark |
| `brand` | Plain text | None | Name beside the mark |
| `eyebrow` | Plain text | None | `<p class="eyebrow">` above the title |
| `lede` | Inline Markdown | None | `<p class="lede">` under the title |
| `meta` | Inline Markdown | None | `<p class="meta">` under the lede |
| `stats` | List of cards | No cards | `<div class="stats">` with one `<div class="stat">` per card |
| `stats[].value` | Plain text or a number | Required | `<b>` in the card |
| `stats[].label` | Inline Markdown | Required | `<span>` in the card |
| `stats[].tone` | `good`, `gap`, `wait` or `none` | `none` | Card class: green, red, amber or neutral |
| `width` | `normal` or `wide` | `normal` | `784px` reading column (`normal`), or `1040px` (`wide`, `<body class="doc-wide">`) |
| `bibliography` | A path to a BibTeX file, relative to the document | `<doc>.bib` beside the document, if it exists | The Sources section; see [Citations](#citations) |
| `toc` | `auto`, `true` or `false` | `auto` | `<nav class="toc">` listing every `##` heading. `auto` shows it when the page has 4 or more. |

## Title and headings

Folio renders `.doc-masthead` above the first `#` heading. That heading supplies both the visible title inside `<header class="doc-header">` and the browser's `<title>`. Only add an eyebrow, lede, metadata or statistics if the reader needs them.

For a fully custom header, omit the Markdown `#` and set frontmatter `title` for the browser. This leaves the theme button at the top right and skips the masthead. Place any branding and date in your own markup.

Every other heading gets an `id` made from its text. The table of contents links to the `##` headings only, so `###` headings never appear in it.

## Diagrams

A fenced block with the language `d2` renders with TALA and inlines as SVG. Adding `#fig:<name>` after `d2` (letters, digits, `-` and `_`) gives the diagram an `id` and auto-numbers it (`Figure 1`, `Figure 2`, ...) in document order so prose can link to it with `[@fig:<name>]`. An italic-only paragraph immediately after the closing fence becomes its `<figcaption>`. Both the label and the caption are optional.

Custom inline SVGs, animated SVGs, Canvas and interactive Svelte visuals are first-class alternatives when a D2 box-and-arrow layout is not the clearest medium. Style them with Tailwind's mapped house tokens or the house CSS variables so they work in both light and dark modes, and align them to the reading column by default. Use `width: wide` when the whole page needs a `1040px` column. A figure that needs extra room can use the wider span while the surrounding text keeps its measure.

````markdown
[@fig:order] shows the write and its confirmation.

```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}
```

*How acme-api stores an order*
````

Renders as `<figure class="diagram" id="fig-order">`, holding the inline SVG and a `<figcaption>` that starts with `<span class="fig-num">Figure 1</span>`. The reference renders as `<a class="xref" href="#fig-order">Figure 1</a>`. The SVG shows at its natural width and shrinks to fit the page. Below 720 px wide it keeps at least 600 px and scrolls sideways, so labels stay legible.

The build prepends `assets/house.d2` to every block, so a block must not declare `classes`, and declares `vars` only for its key (see [Key and read steps](#key-and-read-steps)). The house file sets `direction: right`, so diagrams read left to right unless a block sets its own `direction`. It defines these classes:

| Class | Use it for | Look |
|---|---|---|
| `person` | A human role | Person shape, blue |
| `part` | A component, step or file | White box |
| `store` | A database, file store or folder | Cylinder, red outline |
| `provider` | An outside service or tool | Grey box |
| `replace` | The thing being replaced | Red dashed box |
| `group` | A container that groups nodes | Light box with a bold label |
| `back` | A reply or optional edge | Dashed line |

Labels are plain strings. Write a line break as `\n`. A `|md` label fails the build.

### Key and read steps

A diagram can carry two reading aids. Both are optional, and either one can stand alone.

- **Key**: a short legend, opened from a Key button beside the caption. Each entry is one symbol from the diagram and a name of 1 to 4 words. Pointing at an entry lights every part of the diagram drawn the same way and dims the rest.
- **Read steps**: a walkthrough, opened from a Read button. Each step is one short sentence and lights the nodes and arrows it names.

Both need JavaScript, so a diagram with either one makes the page hydrate, like a multi-file diff. Without JavaScript the diagram and its caption show as usual, and nothing lights up.

The key is d2's own `vars: { d2-legend: { ... } }` block, inside the `d2` fence. It is the only `vars` a block may declare. Each node in it takes a house class, and each edge takes the style of the arrows it explains. Every node in the block is an entry, including a node that an edge creates by naming it, so an edge connects two entries of the key, or one entry to itself (`u -> u`) when the key lists a single box.

| Entry | Lights in the diagram | Example |
|---|---|---|
| Node | Every node with the same house class | `s: "Service" {class: part}` |
| Edge | Every arrow with the same colour and the same dashing | `t -> s: "Reply" {class: back}` |

The build cuts the block out of the diagram, so d2 draws no Legend box of its own. It renders the block on its own with d2 and takes each symbol from that drawing, so a swatch looks exactly like the diagram, in light and dark. Put in only the symbols a reader needs explained. In the prose, name a box by its label, such as "the box Orders", never by its colour.

Read steps go in a separate ` ```read #fig:<name> ` fence for the figure with that label. It can sit anywhere in the document; right after the caption is easiest to maintain. It renders nothing in place. Each line is one step, in the order of the story:

```text
<id>, <id>, ...: One short sentence.
```

An id is any node or edge of the diagram, written as in the `d2` block: `api`, a node in a container `known.sent`, the container `known`, or an edge `api -> db`. An edge id lights every edge from the first node to the second. A step's sentence has at most 20 words.

````markdown
```d2 #fig:order
direction: right
api: "acme-api" {class: part}
db: "Orders" {class: store}
api -> db: "writes the order"
db -> api: "confirms" {class: back}

vars: {
  d2-legend: {
    s: "Service" {class: part}
    t: "Table" {class: store}
    s -> t: "Request"
    t -> s: "Reply" {class: back}
  }
}
```

*How acme-api stores an order*

```read #fig:order
api, api -> db, db: acme-api writes the order to the Orders table.
db -> api: The table confirms the write.
```
````

The build turns the key and the steps into props of the `DiagramTools` component, after the caption. Each `targets` entry is the class that d2 gives that part's `<g>` in the SVG: its d2 id in base64. Each `svg` is d2's own drawing of the symbol, about 24 px wide:

```svelte
<figure class="diagram" id="fig-order">
  <svg …the diagram, without a Legend box…></svg>
  <figcaption><span class="fig-num">Figure 1</span> How acme-api stores an order</figcaption>
  <DiagramTools
    legend={[
      { label: "Service", kind: "node", targets: ["YXBp"], svg: "<svg viewBox=\"-4 -4 128 128\" …>…</svg>" },
      { label: "Table", kind: "node", targets: ["ZGI="], svg: "…" },
      { label: "Request", kind: "edge", targets: ["KGFwaSAtJmd0OyBkYilbMF0="], svg: "<svg viewBox=\"-1 -8 50 16\" …>…</svg>" },
      { label: "Reply", kind: "edge", targets: ["KGRiIC0mZ3Q7IGFwaSlbMF0="], svg: "…" },
    ]}
    steps={[
      { text: "acme-api writes the order to the Orders table.", targets: ["YXBp", "KGFwaSAtJmd0OyBkYilbMF0=", "ZGI="] },
      { text: "The table confirms the write.", targets: ["KGRiIC0mZ3Q7IGFwaSlbMF0="] },
    ]}
  />
</figure>
```

`YXBp` is `api`, `ZGI=` is `db`, and `KGFwaSAtJmd0OyBkYilbMF0=` is `(api -&gt; db)[0]`, d2's id for the first edge from `api` to `db`.

## Code blocks

A fenced block in a language that Shiki knows, such as `ts`, `bash`, `yaml`, `json` or `markdown`, is highlighted at build time by Pierre. It renders as a `<diffs-container>` with the highlighted code in a declarative shadow root, so it needs no script. Long lines wrap.

Two more fence names render the same way, for content that is not code in a real language:

| Fence | Use it for | Highlighting |
|---|---|---|
| ` ```pseudo ` | Logic and algorithms written as pseudocode | Keywords, constants, calls, strings, numbers, comments and operators. Other words stay plain. |
| ` ```text ` | File trees and call trees | None |

The `pseudo` grammar is part of this skill, in `app/src/lib/pseudo.ts`. Its keywords are `if`, `else`, `elif`, `then`, `for`, `each`, `in`, `while`, `until`, `return`, `break`, `continue`, `on`, `when`, `await`, `async`, `try`, `catch`, `finally`, `throw`, `and`, `or`, `not`, `is`, `new`, `emit`, `call`, `let`, `set`, `match`, `case` and `end`. Its constants are `true`, `false`, `null`, `none` and `nil`. A word directly before `(` is a call. A comment starts with `#` or `//`.

```pseudo
on(save)
  if content is unchanged
    return cached result
  write new content
  invalidate cache
```

Any other block, including one with no language, renders as `<pre data-lang="<lang>"><code>`. The language shows as a small label on the block.

## Several files

A `::: files` div holds two or more code fences that belong together, such as the files of one example. Each fence names its language and then its file path. The block renders as one frame, like an editor: a file tree of the paths on the left and one file's code on the right, with its path as the header. Folders nest, and a folder with only one folder inside shows as one row (`apps/sapio`). The first file is open when the page loads, and clicking a file in the tree shows it.

````markdown
::: files
```ts apps/sapio/agent.ts
import { defineAgent } from "./runtime";
import { present } from "./tools/present";

export const agent = defineAgent({
  tools: [present],
  output: { toolId: "mcp__sapio__present" },
});
```
```ts apps/sapio/tools/present.ts
import { tool } from "../runtime";
import { Cards } from "../cards";

export const present = tool({
  description: "Show the answer as cards.",
  input: Cards,
});
```
```ts apps/sapio/cards.ts
import * as z from "zod";

export const Cards = z.array(z.object({ title: z.string(), body: z.string() }));
```
:::
````

::: files
```ts apps/sapio/agent.ts
import { defineAgent } from "./runtime";
import { present } from "./tools/present";

export const agent = defineAgent({
  tools: [present],
  output: { toolId: "mcp__sapio__present" },
});
```
```ts apps/sapio/tools/present.ts
import { tool } from "../runtime";
import { Cards } from "../cards";

export const present = tool({
  description: "Show the answer as cards.",
  input: Cards,
});
```
```ts apps/sapio/cards.ts
import * as z from "zod";

export const Cards = z.array(z.object({ title: z.string(), body: z.string() }));
```
:::

- **Every fence needs a path.** The path follows the language (` ```ts src/agent.ts `), or stands alone when its extension names the language (` ```src/agent.ts `). Each path appears once per block.
- **Only code fences.** Prose, a `diff`, a `d2` or a `read` fence inside the div fails the build. Put the explanation before or after the block.
- **The tree is @pierre/trees, the code is Pierre.** Both render at build time into declarative shadow roots and share the Pierre theme. Below 720 pixels the tree sits above the code, at most four and a half rows tall.
- **One height, like an editor.** The block is as tall as its longest file, or its tree if that is taller, up to `min(640px, 75vh)`. Switching files never changes its height: a short file leaves space below it. Past the limit the code scrolls inside the block, and so does a long tree. Long lines do not wrap; the file scrolls sideways. Choosing a file opens it at its first line.
- **Switching needs JavaScript.** The block hydrates the page, as a multi-file diff does. The tree's own script is about 215 kB; a page that did not hydrate before also gains Svelte and the page itself as script. Without JavaScript the tree shows, and every file shows beside it, stacked under its path in one scrolling pane of the same height. A printed page shows every file at full length and no tree.

## Diffs

A `diff` fenced block renders with Pierre too, as added and removed rows with line numbers and syntax highlighting. Five rules decide what it shows.

- **A bare hunk names its language.** A block without git file headers (`diff --git` or `---`) must name a language or a file path after `diff`. With a language, the block has no file header. With a path, the path is the header and its extension picks the language.
- **`pseudo` and `text` work after `diff` too.** ` ```diff pseudo ` highlights a change to pseudocode. ` ```diff text ` shows a change to a file tree or a call tree with no highlighting. A path that ends in `.pseudo` picks `pseudo`.
- **A changed line is a pair of whole lines.** Pierre parses every diff line as real code. Write the old line whole after `-` and the new line whole after `+`. Do not wrap a long `+` line onto a second `+` line by hand: Pierre reads the second line as a new line of code.
- **`split` shows two columns.** Add the word `split` after the language or path. Without it the diff is unified.
- **Two or more files become a switch.** Paste the output of `git diff`. When it holds two or more files, the block becomes one framed diff with a unified and split switch above it. The switch needs JavaScript; without it the diff stays unified. It hydrates the page, as a diagram's key and read steps do.

```diff ts
 defineAgent({
   tools: [question, find_projects, document_status, find_budget_lines, propose_change_order, present],
-  output: { schema: Cards },
+  output: { toolId: "mcp__sapio__present" },
 })
```

The block above starts with ` ```diff ts `. The same lines with ` ```diff apps/sapio/agent.ts split ` show the path as a header, in two columns:

```diff apps/sapio/agent.ts split
 defineAgent({
   tools: [question, find_projects, document_status, find_budget_lines, propose_change_order, present],
-  output: { schema: Cards },
+  output: { toolId: "mcp__sapio__present" },
 })
```

A ` ```diff pseudo ` block shows the same kind of change in pseudocode:

```diff pseudo
 on(save)
+  if content is unchanged
+    return cached result
   write new content
+  invalidate cache
```

The page ships only the grammars its switches use. A page with no switch ships no highlighter at all.

## Callouts

A blockquote whose first line is a GitHub alert marker becomes a callout.

```markdown
> [!WARNING]
> The v1 endpoints stop answering on 1 Dec.
```

| Marker | Renders as | Label colour |
|---|---|---|
| `[!NOTE]` | `<aside class="callout callout-note">` | Blue |
| `[!TIP]` | `<aside class="callout callout-tip">` | Green |
| `[!IMPORTANT]` | `<aside class="callout callout-important">` | Amber |
| `[!WARNING]` | `<aside class="callout callout-warning">` | Amber |
| `[!CAUTION]` | `<aside class="callout callout-caution">` | Red |

Each callout starts with `<p class="callout-label">` holding the kind as a word. A blockquote without a marker stays a plain `<blockquote>`.

## Status pills

An inline code span that holds the word `status`, a colon and a kind becomes a pill. Text after the kind, separated by a space, replaces the default label.

```markdown
| Check | Status |
|---|---|
| Name matches the folder | `status:built` |
| Runs on every push | `status:partly Weekly only` |
```

| Kind | Default label | Colour | Rendered |
|---|---|---|---|
| `built` | Built | Green | `status:built` |
| `gap` | Gap | Red | `status:gap` |
| `partly` | Partly | Amber | `status:partly` |
| `none` | Not started | Grey | `status:none` |
| `done` | Done | Green | `status:done` |
| `here` | We are here | Blue | `status:here` |
| `partly` with a custom label | The text after the kind | Amber | `status:partly Weekly only` |

Renders as `<span class="pill built">Built</span>`. Pills work in paragraphs, list items, table cells and the frontmatter `lede`, `meta` and stat labels. Inside a fenced code block the text stays literal, and an inline code span with any other `status:*` value (such as `` `status:200` `` or `` `status:open` ``) stays plain code.

## Fenced divs

A line `::: <kind>` opens a div and a line holding only `:::` closes it. Both lines start in the first column. Divs do not nest [@plugins].

````markdown
::: steps
1. **Write the migration** `status:done`
   The orders table has the new column.
2. **Backfill the column** `status:here`
   The job runs at night.
3. **Drop the old column**
   After one week without errors.
:::
````

| Kind | Renders as | Content |
|---|---|---|
| `steps` | `<div class="steps">` | A numbered list. Each item is a step, numbered in its own column. |
| `card` | `<div class="card">` | Any Markdown, in a white bordered card. |
| `files` | `<div class="files">`, a file tree beside the code | Two or more code fences, each with a file path. See [Several files](#several-files). |
| `footer` | `<footer class="doc-footer">` | A colophon, muted and smaller: how the page was made, or a caveat. Sources go in the `.bib` file; see [Citations](#citations). |

In a `steps` div, a bold first line becomes `<p class="step-title">`, together with the rest of that line. An item with a `done` pill gets `<li class="done">`. An item with a `here` pill gets `<li class="here">`, the current step. A `steps` div holds at most one `here` pill.

A step title can start with its own label: one letter or a number of one to three digits, then `.` or `)` and a space. If every title in the list has a label, the build removes each label from its title and shows it in the number column as `<span class="step-label">`. Use this when the text refers to the steps by letter, for example "fix B". If only some titles have a label, the list keeps its numbers and the titles do not change.

````markdown
::: steps
1. **A. Cache the token**
   Keep the token until it expires.
2. **B. Retry on 429**
   Wait for the time in `Retry-After`.
:::
````

## Citations

Sources live in a BibTeX file beside the document, and the prose cites them where a claim is made. The build numbers the sources in the order they are first cited and adds a Sources section at the end of the page, before any `::: footer`.

```bibtex
@online{step,
  author = {{Trigger.dev}},
  title = {Step class},
  url = {https://example.com/docs/step},
  urldate = {2026-10-21},
  note = {The retry options a step accepts.},
}

@software{retry,
  title = {Retry helper},
  organization = {acme/payments},
  path = {src/retry.ts},
  version = {4f2c9a1},
  urldate = {2026-10-21},
  note = {The wait doubles on each attempt.},
}
```

````markdown
A step retries up to three times [@step], and each wait is twice the last [@retry].
Both limits can change per call [@step; @retry].
````

| Part | Rule |
|---|---|
| File | `<doc>.bib` beside the document, with the same name: `design.bib` for `design.md`. Frontmatter `bibliography: <path>` points elsewhere, relative to the document. |
| Citation | `[@key]` for one source, `[@a; @b]` for several. In inline code or a fenced block it stays text. |
| Numbers | Each source gets the next number when it is first cited. `[@a]` renders as `[1]`; `[@a; @b]` renders as `[1][2]`, each marker its own link, in number order. |
| Every entry is cited | An entry that nothing cites fails the build. A `.bib` file in a document without citations must be empty. |
| No section | A document without citations gets no Sources section. |

Entry types are `@online` for a web page, `@software` for code, `@misc`, `@article` and `@book`. Any other type renders like `@misc`. Every type uses the same format, so pick the one that names the source best.

| Field | Renders as |
|---|---|
| `title` | The title in `<strong>`, linked when `url` is set |
| `author` | The names after the title. Write an organisation in double braces: `{{Trigger.dev}}`. |
| `organization`, `publisher`, `howpublished` | After the title, when there is no `author` |
| `date` or `year` | After the author |
| `path` | A repo-relative code path in `<code>` |
| `version` | The commit or release the source was read at: "at `4f2c9a1`" |
| `url` | The link on the title |
| `urldate` | The day you read it, written `2026-10-21`: "Read 21 Oct 2026." |
| `note` | What the source supports, as a short sentence |

A missing field is left out. Field text is TeX: `\texttt{x}` renders as code, `--` as a dash and `~` as a space, so write `\textasciitilde{}` for a tilde in a note. `path`, `version` and `url` are read as typed.

Under a `## Retries` heading, the two entries above render as:

```html
<a class="cite" href="#ref-step" id="cite-step-1">[1]</a>
<a class="cite" href="#ref-retry" id="cite-retry-1">[2]</a>
<a class="cite" href="#ref-step" id="cite-step-2">[1]</a><a class="cite" href="#ref-retry" id="cite-retry-2">[2]</a>

<section class="doc-sources" aria-labelledby="sources">
  <h2 id="sources">Sources</h2>
  <ol>
    <li id="ref-step"><strong><a href="https://example.com/docs/step">Step class</a></strong>, Trigger.dev. Read 21 Oct 2026. The retry options a step accepts.<span class="cited-in">Cited in: <a class="backref" href="#cite-step-1" aria-label="Back to citation 1 of 2, in Retries">Retries</a><a class="backref backref-n" href="#cite-step-2" aria-label="Back to citation 2 of 2, in Retries">2</a></span></li>
    <li id="ref-retry"><strong>Retry helper</strong>, acme/payments, <code>src/retry.ts</code> at <code>4f2c9a1</code>. Read 21 Oct 2026. The wait doubles on each attempt.<span class="cited-in">Cited in: <a class="backref" href="#cite-retry-1" aria-label="Back to citation 1 of 2, in Retries">Retries</a><a class="backref backref-n" href="#cite-retry-2" aria-label="Back to citation 2 of 2, in Retries">2</a></span></li>
  </ol>
</section>
```

The Sources heading is in the table of contents like any other `##` heading. Each entry ends with a `Cited in:` line that links back to each citation: a name is the nearest `##` heading above that citation, and further citations under the same heading appear as small numerals.

## Tables

GitHub tables render inside `<div class="table-wrap">`, which scrolls sideways when the table is wider than the page. Column alignment from the separator row is kept. A right-aligned column (`--:`) also uses tabular numbers.

For a list of label/value pairs, leave both header cells empty. Start with `| | |` on one line, then `|---|---|` on the next. Folio removes the header row and marks the first cell of each remaining row as a heading with `scope="row"`.

## Svelte in .svx documents

A `.svx` document is the same Markdown with Svelte allowed in it: every rule above applies. [interactive.svx](interactive.svx) uses each part below [@examples].

| Part | Rule |
|---|---|
| `<script>` | At most one instance `<script lang="ts">`, anywhere at the top level. It holds imports and state for the whole document. A second one fails the build. |
| Components | Write them inline as Svelte markup, or import a `.svelte` file with a path relative to the document, such as `import Backoff from "./Backoff.svelte"`. Leave a blank line around Markdown inside a component. |
| `<style>` | One `<style>`, scoped to the markup in this document. Because CSS layers run `theme, base, house, components, utilities`, Tailwind classes and scoped styles override house defaults cleanly. Use Tailwind semantic tokens or house CSS variables (`var(--line)`, `var(--paper)`, `var(--radius)`, `var(--blue)`) so the part follows light and dark. |
| Tailwind and shadcn-svelte | Tailwind CSS v4 utilities work in `.md`, `.svx` and imported `.svelte` files (scanned per document so unused utilities are omitted). Bundled shadcn-svelte components are available via `$ui/<name>` (`accordion`, `alert`, `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `label`, `popover`, `progress`, `select`, `separator`, `slider`, `switch`, `tabs`, `textarea`, `toggle`, `toggle-group`, `tooltip`), with `cn` from `$ui/utils` and icons from `@lucide/svelte`. |
| Braces | `{` and `}` in prose start a Svelte expression. Write a literal brace as `&#123;` and `&#125;`. Braces in code spans and fenced blocks stay literal. |
| Frontmatter | The frontmatter keys are constants in the document, so `{lede}` prints the lede. Do not declare a variable with the name of a key. |
| No JavaScript | The page is prerendered: it shows each component in its first state. |

House colors are available as CSS variables and as Tailwind utilities such as `bg-card`, `text-muted-foreground`, `border-border` and `text-danger`. Both these colors and `dark:*` follow the system preference and the reader's theme switch. Use `?inline` for local assets imported through Vite, e.g. `url("./sky.webp?inline")` in a component stylesheet. A plain relative image URL in the HTML still needs its original file.

A `.svx` document with a `<script>`, a component, an event handler or a `bind:` directive hydrates the whole page; one without them ships no more script than a `.md` document. In a `.md` document, braces and `$` are always literal text.

## Raw HTML

Raw HTML in Markdown passes through unchanged, including custom `<svg>`, `<canvas>`, `<figure>` or Tailwind-styled `<div>` blocks. In a `.md` document, a capitalised tag such as `<Card>` is read as a Svelte component and fails, and `<script>` tags do not hydrate, so use `.svx` whenever the page needs client-side interactivity.

## Light and dark

Every page supports both schemes. There is no syntax for it.

| Part | Behaviour |
|---|---|
| Default | The page follows the reader's system setting, through `<meta name="color-scheme" content="light dark">` and `light-dark()` colour tokens in `style.css`. |
| Toggle | A button at the top right switches to the scheme not on screen. A choice that differs from the system setting is stored in `localStorage` under `color-scheme`. Switching back to the system scheme removes it. |
| Scripts | One line in `<head>` applies the stored choice before the page paints, and one short script at the end of `<body>` handles the button. In a page without a diff switch, a `::: files` block, a diagram key, read steps or Svelte, they are the only JavaScript, about 860 bytes. |
| Without JavaScript | The page still follows the system setting. The toggle has no effect. |
| Diagrams and code | `style.css` recolours the `house.d2` palette and the D2 default colours, and Pierre's code follows the page scheme [@style; @housed2]. A diagram colour outside that palette keeps its light value. |
| Print | Always light. The button is hidden. |

## Build failures

Each failure prints `build: <message>` and exits with code 1. Where the source has a line, the message starts with `<file>:<line>:`.

| Condition | Message contains |
|---|---|
| No path given, a file that is not `.md` or `.svx`, or a file that cannot be read | `usage:`, `must be a .md or .svx file` or `cannot read` |
| Neither a `#` heading nor frontmatter `title` | `no title` |
| Frontmatter that is not a YAML mapping | `frontmatter must be a YAML mapping` or `frontmatter is not valid YAML` |
| `title`, `width`, `date`, `brand`, `eyebrow`, `lede` or `meta` that is not a string | `frontmatter "<key>" must be a string` |
| Invalid calendar date on a standard page | `frontmatter date must be a calendar date in YYYY-MM-DD form` |
| Invalid or unreadable logo on a standard page | `frontmatter logo must be a local SVG, PNG, WebP or JPEG path, or false` or `cannot read logo` |
| `width` outside `normal` and `wide` | `frontmatter width` |
| `stats` that is not a list | `frontmatter stats must be a list` |
| A card without `value` or `label`, or with an unknown `tone` | `frontmatter stats[n]` |
| `toc` outside `auto`, `true` and `false` | `frontmatter toc must be auto, true or false` |
| An unknown fenced div kind | `unknown fenced div kind` |
| A div inside a div | `fenced divs do not nest` |
| A `:::` with no open div, or an open div at the end of the file | `":::" closes nothing` or `unclosed` |
| A `steps` div without a numbered list | `"::: steps" needs a numbered list` |
| Two or more `here` pills in one `steps` div | `"::: steps" has n "here" pills` |
| A fence in a `files` div with no file path | `a fence in "::: files" needs a file path` |
| Two fences in one `files` div with the same path, at the second | `"<path>" is already a file of this "::: files"` |
| Prose or another block in a `files` div, at its line | `"::: files" holds only code fences` |
| A `diff`, `d2` or `read` fence in a `files` div | `fence is not a file` |
| A `files` div with fewer than two fences | `"::: files" holds n file(s); it needs two or more` |
| A `[@key]` citation with no bibliography | `citations need a bibliography: add <doc>.bib` |
| A citation whose key is not in the `.bib` file | `unknown citation "@key"` |
| A `.bib` entry that nothing cites, at its line in the `.bib` file | `source "key" is never cited` |
| A `.bib` file that does not parse | `bibliography does not parse:` and the parser's message |
| `bibliography` that is not a string, or names a file that does not exist | `frontmatter "bibliography" must be a string` or `cannot read bibliography` |
| A `diff` block without file headers, language or path | `needs a language or a file path` |
| A `diff` block whose hunks do not match their `@@` line counts | `diff does not parse` |
| A `\|md` label in a `d2` block | `d2 uses a \|md label` |
| A `d2` label that is not `#fig:<name>` | `is not #fig:<name>` |
| Two diagrams with the same label | `is already used at line` |
| A `[@fig:<name>]` with no diagram of that label | `unknown figure "@fig:<name>"` |
| A `d2` block that is never closed | `unclosed d2 code fence` |
| A `d2` block that does not compile, or no `d2` on the path | `d2 failed for the diagram` or `cannot find the` |
| A `d2` block with `vars` other than one `d2-legend` block | `a diagram declares no vars but its key` |
| A `vars` block whose braces never close | `the vars block is never closed` |
| A key entry over 4 words or with a full stop | `legend label "<label>" is not a short name` |
| A key entry drawn like nothing in the diagram, such as a class no node uses | `legend item "<label>" matches nothing in the diagram` |
| A `read` fence without a `#fig:<name>` label | `read fence has no figure label` |
| A `read` fence for a label no diagram has | `read fence names unknown figure "#fig:<name>"` |
| A second `read` fence for one figure | `already has a read fence at line` |
| A `read` fence with no steps | `read fence has no steps` |
| A read step without `: ` after its ids, at the step's line | `read step is not "ids: One short sentence."` |
| A read step with an empty id, such as `a, , b` | `read step has an empty id` |
| A read step id that names no node or edge of the diagram, at the step's line | `"<id>" is not in figure "#fig:<name>"` |
| A read step over 20 words or longer than one sentence | `read step is more than one short sentence` |
| A `.svx` document that is not valid Svelte, such as one with two `<script>` blocks | The Svelte message, such as `A component can have a single top-level <script>`, at its file, line and column |
| A `.svx` component that throws while the page prerenders, such as an undefined variable | `the page threw while prerendering`, with the error. It has no line. |

If the first run cannot install the app's dependencies, the build prints `bun install failed` with the app's folder.
