# Folio syntax

[Build a page](../assets/cookbook/how-to.md) with Bun. A plain Markdown file can include tables, [diagrams](diagrams.md), [code and diffs](code.md) and [citations](citations.md). Use Svelte for live state. See [build failures](troubleshooting.md) for diagnostics.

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
| `bibliography` | A path to a BibTeX file, relative to the document | `<doc>.bib` beside the document, if it exists | The Sources section; see [Citations](citations.md) |
| `toc` | `auto`, `true` or `false` | `auto` | `<nav class="toc">` listing every `##` heading. `auto` shows it when the page has 4 or more. |

## Title and headings

Folio renders `.doc-masthead` above the first `#` heading. That heading supplies both the visible title inside `<header class="doc-header">` and the browser's `<title>`. Only add an eyebrow, lede, metadata or statistics if the reader needs them.

For a fully custom header, omit the Markdown `#` and set frontmatter `title` for the browser. This leaves the theme button at the top right and skips the masthead. Place any branding and date in your own markup.

Every other heading gets an `id` made from its text. The table of contents links to the `##` headings only, so `###` headings never appear in it.

## Math

Write `$x_{n+1}$` inline. Put `$$` on lines around a display equation, or use a `math` fence. TeX braces inside math work in both `.md` and `.svx`. Write `\$` for a literal dollar sign. Use code spans or ordinary code fences to show the source. See [writing with math](math.md) for KaTeX notation, calculations and function plots.

## Tables

GitHub tables render inside `<div class="table-wrap">`, which scrolls sideways when the table is wider than the page. Column alignment from the separator row is kept. A right-aligned column (`--:`) also uses tabular numbers.

For a list of label/value pairs, leave both header cells empty. Start with `| | |` on one line, then `|---|---|` on the next. Folio removes the header row and marks the first cell of each remaining row as a heading with `scope="row"`.

## Svelte in .svx documents

Use the same Markdown in a `.svx` file to add Svelte 5. See [the export example](../assets/cookbook/explanations.svx) for shared state across figures.

| Part | Rule |
|---|---|
| `<script>` | At most one instance `<script lang="ts">`, anywhere at the top level. It holds imports and state for the whole document. A second one fails the build. |
| Components | Write them inline as Svelte markup, or import a `.svelte` file with a path relative to the document, such as `import RetryLab from "./RetryLab.svelte"`. Leave a blank line around Markdown inside a component. |
| `<style>` | One `<style>`, scoped to the markup in this document. Because CSS layers run `theme, base, house, components, utilities`, Tailwind classes and scoped styles override house defaults cleanly. Use Tailwind semantic tokens or house CSS variables (`var(--line)`, `var(--paper)`, `var(--radius)`, `var(--blue)`) so the part follows light and dark. |
| Tailwind and shadcn-svelte | Tailwind CSS v4 utilities work in `.md`, `.svx` and imported `.svelte` files (scanned per document so unused utilities are omitted). Use the [component catalog](components.md) to choose and import bundled controls from `$ui/<name>`, with `cn` from `$ui/utils` and icons from `@lucide/svelte`. |
| Braces | `{` and `}` in prose start a Svelte expression. Write a literal brace as `&#123;` and `&#125;`. Braces in code spans and fenced blocks stay literal. |
| Frontmatter | The frontmatter keys are constants in the document, so `{lede}` prints the lede. Do not declare a variable with the name of a key. |
| Initial render | Folio prerenders the initial view. Interactive components can rely on the JavaScript bundled in the file. |

House colors are available as CSS variables and as Tailwind utilities such as `bg-card`, `text-muted-foreground`, `border-border` and `text-danger`. Both these colors and `dark:*` follow the system preference and the reader's theme switch. Use `?inline` for local assets imported through Vite, e.g. `url("./sky.webp?inline")` in a component stylesheet. A plain relative image URL in the HTML still needs its original file.

A `.svx` document with a `<script>`, a component, an event handler or a `bind:` directive hydrates the whole page. Static math alone adds no client script. In a `.md` document, braces outside math stay literal.

## Raw HTML

Raw HTML in Markdown passes through unchanged, including custom `<svg>`, `<canvas>`, `<figure>` or Tailwind-styled `<div>` blocks. In a `.md` document, a capitalised tag such as `<Card>` is read as a Svelte component and fails, and `<script>` tags do not hydrate, so use `.svx` whenever the page needs client-side interactivity.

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

A line `::: <kind>` opens a div and a line holding only `:::` closes it. Both lines start in the first column. Divs do not nest.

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
| `files` | `<div class="files">`, a file tree beside the code | Two or more code fences, each with a file path. See [Several files](code.md#several-files). |
| `footer` | `<footer class="doc-footer">` | A colophon, muted and smaller: how the page was made, or a caveat. Sources go in the `.bib` file; see [Citations](citations.md). |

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

## Light and dark

Use the [house tokens](../assets/style.css). The reader can override the system theme with the masthead switch. Folio remembers the choice when storage is available. The diagram palette and Pierre code adapt to both schemes. Check custom SVG fills and imported images in both. Print uses light colors.
