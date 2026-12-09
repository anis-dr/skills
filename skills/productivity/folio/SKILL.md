---
name: folio
description: "Write any HTML document, article, blog post, report, explanation, teammate handoff, runbook or interactive page in Markdown (.md) or Markdown with Svelte (.svx), and build it into one self-contained HTML file in the house visual style: light and dark modes, highlighted code and diffs, file browsers, callouts, status pills, numbered steps, stat cards, D2 diagrams, custom SVGs, animations and embedded mini-apps. Use when the user wants a document, article, handoff or report as HTML, a shareable page, or a nicer view of a Markdown file. For a PDF use technical-pdf instead."
---

# Folio

Write Markdown (`.md`) for static pages, or Markdown with Svelte 5 (`.svx`) whenever interactivity, animations, reactive SVGs or embedded mini-apps explain the topic better. `scripts/build.ts` prerenders the source with SvelteKit into **one self-contained `.html` file** with house CSS, scripts and diagrams inlined. External assets (images, fonts, scripts) are allowed when needed.

You have full creative freedom over structure, voice and format. Shape each page for its reader and purpose (blog post, report, article, teammate handoff, interactive explainer, runbook, reference) instead of forcing a fixed template.

Keep the house visual style as your foundation. The typography, spacing, warm surfaces and light/dark tokens live in [assets/style.css](assets/style.css), and the builder ships **Tailwind CSS v4** plus **shadcn-svelte** (`$ui/*`) and **`@lucide/svelte`** icons wired directly to those house tokens. CSS layers run in order `theme, base, house, components, utilities`, so Tailwind utilities, shadcn components and scoped `<style>` blocks in `.svx` or `.svelte` files override house defaults cleanly without specificity fights. Every block (prose, tables, code, diagrams, SVGs and mini-apps) stays inside the document's single vertical grid (`main`); if a whole page needs more horizontal room, set frontmatter `width: wide` (`1040px`) rather than breaking individual boxes out of the column. Respect `prefers-reduced-motion` on custom animations.

## Reference files

The files in [assets/examples/](assets/examples/) are **feature references** showing how the builder's syntax and components work. Treat them as documentation, not templates to copy or start from.

- [reference.md](assets/examples/reference.md): complete syntax and build-error reference. Read it when using house syntax.
- [interactive.svx](assets/examples/interactive.svx) and [Backoff.svelte](assets/examples/Backoff.svelte): reference for a rich interactive `.svx` explainer with a discrete-event animated SVG simulator (load histogram, client swimlanes, scrubbable playhead, hover inspection, synced probability diagram), Tailwind classes, shadcn-svelte (`$ui/*`) and multi-file diffs.
- [status.md](assets/examples/status.md), [design.md](assets/examples/design.md), [how-to.md](assets/examples/how-to.md): reference examples of stat cards, status pills, numbered steps, D2 diagrams with keys and read steps, tables and BibTeX citations.
- [assets/house.d2](assets/house.d2): D2 variables and classes prepended to every ` ```d2 ` block.
- [scripts/build.ts](scripts/build.ts): the builder. Needs Bun (and the `d2` CLI with TALA if the page uses ` ```d2 ` blocks). Installs [app/](app/) dependencies on first run.
- [app/](app/): the SvelteKit app and remark plugins (`app/plugins/`).

## Building blocks

Every feature below is optional. Pick only what serves the page. Full syntax details are in [reference.md](assets/examples/reference.md).

- **Frontmatter (all optional):** `title` (fallback `<title>` when using a custom header instead of a Markdown `#` H1), `eyebrow`, `lede`, `meta`, `stats` (any number of cards with `value`, `label`, `tone`: `good`, `gap`, `wait`, `none`), `width` (`normal` at `784px` or `wide` at `1040px`), `toc` (`auto`, `true`, `false`), `bibliography` (custom `.bib` path).
- **Title and column width:** The first `#` heading becomes the page title inside `.doc-header` (or omit `#` and set frontmatter `title` for a custom hero). Keep every block aligned to the document's single vertical grid (`784px` by default, or `1040px` across the whole page with frontmatter `width: wide`).
- **Tailwind CSS v4 and shadcn-svelte:** Tailwind utilities work in `.md`, `.svx` and sibling `.svelte` files (the build scans only the document and its imported components, so unused CSS is never shipped). Semantic colors (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `bg-secondary`, `text-destructive`, the roles `text-danger`, `text-warning`, `text-success` with their `-bg` fills, plus `bg-paper`, `text-ink-2`, etc.) and `dark:*` variants automatically follow both OS dark mode and the page's scheme toggle. In `.svx` and `.svelte`, import bundled shadcn-svelte components from `$ui/<name>` (`accordion`, `alert`, `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `label`, `popover`, `progress`, `select`, `separator`, `slider`, `switch`, `tabs`, `textarea`, `toggle`, `toggle-group`, `tooltip`), `cn` from `$ui/utils`, and icons from `@lucide/svelte`.
- **Custom SVGs, animations and mini-apps (`.svx`):** Write inline `<svg>`, Canvas, CSS/SVG animations, or Svelte 5 components directly in `.svx` (one top-level `<script lang="ts">`, optional scoped `<style>`, and imported `.svelte` files beside the document). Escape literal braces in `.svx` prose as `&#123;` and `&#125;`. Plain HTML passes through in both `.md` and `.svx` (keep HTML tags lowercase in `.md`, and note that interactive `<script>` tags only hydrate in `.svx`).
- **D2 diagrams (optional):** ` ```d2 ` renders with TALA and inlines as SVG. Add `#fig:<name>` to auto-number (`Figure 1`, `Figure 2`, ...) and link from prose with `[@fig:<name>]`. An italic-only paragraph right after the fence becomes `<figcaption>`. Optional `vars: { d2-legend: { ... } }` adds an interactive Key button, and ` ```read #fig:<name> ` adds step-by-step Read walkthrough highlights.
- **Code, diffs and file browsers:** Shiki languages (`ts`, `bash`, `yaml`, `json`, ...) highlight at build time via Pierre. ` ```pseudo ` highlights pseudocode; ` ```text ` stays plain. ` ```diff ` highlights diffs (name a language or path if there are no git headers; add `split` for two columns; multi-file git diffs get a unified/split toggle). `::: files` wraps two or more fenced files (` ```ts path/to/file.ts `) into an editor-style file tree and code viewer.
- **Callouts, pills, steps and cards:** `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]` become callouts. Inline code `status:built`, `status:gap`, `status:partly`, `status:none`, `status:done`, `status:here` (optionally followed by a custom label) become pills; any other `status:*` inline code stays plain code. `::: steps` turns an ordered list into ruled, numbered steps (`status:done` / `status:here` style items); when every step title starts with its own label (`**A. Title**`), the labels replace the numbers. `::: card` makes a bordered card. `::: footer` makes a muted colophon. Divs do not nest.
- **Tables:** Every table sits in a scrolling card. For label/value facts (scope, owner, where to start), write a two-column table with empty header cells (`| | |` then `|---|---|`); the build drops the empty header row and makes the first column row headers (`<th scope="row">`), set in the heading weight, so do not bold the labels. Give the header cells names only when the columns need them.
- **Sources (optional):** Only add a `<doc>.bib` file when the document actually cites sources. Cite inline with `[@key]` or `[@a; @b]`; the build numbers them in first-citation order and appends a Sources section with back-links. Omit `.bib` completely when no bibliography is needed.

## Optional skills

Load only the skills that help the piece you are writing.

| Skill | When to load | Why |
|---|---|---|
| "scratchpad" | Before creating files | Picks the output folder. |
| "principles" | When writing an evidence-backed report or quoting measurements (`references/prove-it-works.md`, `references/explain-the-number.md`) | Keeps claims grounded and numbers scoped. |
| "verify-this" | When a claim about running behavior has not been checked yet | Verifies it or marks it unverified. |
| "technical-writing" | For formal docs, specs, references or runbooks, or when prose needs tightening | Clear structure and sentences. Skip its strict Diátaxis/STE constraints on blogs, essays, narrative explainers or teammate handoffs where they hurt flow. |
| "show-me" | When choosing between prose, tables, code sketches, diffs, SVGs or interactive visuals | Picks the clearest visual form for each point. |
| "diagram-rules" | Before drawing a conceptual or architecture diagram | Keeps node count, labels and layout legible. |
| "d2" | When writing a ` ```d2 ` block | D2 syntax. If "d2" isn't installed, ask the user to run `npx skills add benjaminwestern/google-engineer-skills --skill d2`, then continue. |
| "craft-design-engineering", "apple-design", "emil-design-eng" | Only when modifying `assets/style.css` | The house style was designed with these. If "craft-design-engineering" isn't installed, ask the user to run `npx skills add gustavo-fior/craft --skill craft-design-engineering`, then continue. |

## Workflow

1. **Choose format and structure.** Decide what shape best serves the reader (blog, report, article, handoff, explainer, runbook, reference). Pick `.md` for static pages, or `.svx` when interactive widgets, animations or custom Svelte components add clarity. Gather any code, measurements or sources the piece relies on.
2. **Write.** Save the source to `.scratchpad/<slug>/<slug>.md` or `.svx` (per the `"scratchpad"` skill; if the repo has no gitignored scratchpad, ask where). Add `<slug>.bib` only if you are citing sources.
3. **Build.** Run `bun <skill-dir>/scripts/build.ts .scratchpad/<slug>/<slug>.md` (or `.svx`). It writes `<slug>.html` beside the source and removes temporary build files. On error it prints `build: <file>:<line>: <message>`; fix and rebuild.
4. **Verify visually.** Render headless in Chrome and inspect the screenshots (checklist below). Fix any visual, layout, dark-mode or overflow issues, rebuild and check again.
5. **Deliver.** Tell the user the path to `<slug>.html`. Keep the `.md`/`.svx` source (and `.bib`, if used) beside it.

**Living documents.** When updating an existing status page, roadmap or living doc, edit the same `.md`/`.svx` in place, refresh counts/dates/citations, move `status:here` / `status:done` pills, and rebuild.

## Visuals and diagrams

- **Choose the right medium.** Use custom inline SVGs (static or animated), Canvas, or interactive Svelte widgets when explaining mechanics, timelines, data, state machines or spatial ideas. Use ` ```d2 ` when TALA auto-layout fits a box-and-arrow architecture diagram.
- **Interactive craft bar:** Do not settle for bare sliders above a static table. When building an interactive `.svx` section or mini-app, let the reader *see* the mechanism directly: animated SVGs, timelines, histograms, state machines, flow visualizers, hover/click inspection, scrubbable playback and instant scenario presets using `$ui/*` components and Tailwind tokens. Use deterministic seeded randomness so prerendered HTML matches client hydration cleanly, and make sure the prerendered initial state already tells the full story with JavaScript off.
- **When using custom SVGs or apps:** style with Tailwind's mapped house tokens (`bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, ...) or CSS variables (`--paper`, `--ink`, `--line`, `--blue`, ...) so light and dark modes stay balanced, keep every widget aligned to the document vertical grid, keep text legible at mobile widths, include a sensible initial prerendered state for no-JS readers, and wrap animations in `@media (prefers-reduced-motion: no-preference)` (or provide a reduced-motion fallback).
- **When using ` ```d2 `:** `house.d2` sets `direction: right` and defines `person`, `part`, `store`, `provider`, `replace`, `group`, plus `class: back` for dashed replies. Use plain string labels with `\n` (not `|md ... |`). For labeled figures (` ```d2 #fig:<name> `), refer to them with `[@fig:<name>]` and keep captions short.

## Verification checklist

Render headless and read the screenshots so you verify what the reader actually sees. Never `open` the file or a screenshot on the user's screen.

```bash
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"   # or chromium on Linux
tmp="$(mktemp -d)"
page="file://$PWD/.scratchpad/<slug>/<slug>.html"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=1280,6000 --screenshot="$tmp/desktop.png" "$page"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=520,9000 --screenshot="$tmp/narrow.png" "$page"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --blink-settings=preferredColorScheme=0 --window-size=1280,6000 --screenshot="$tmp/dark.png" "$page"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --blink-settings=scriptEnabled=false --window-size=1280,6000 --screenshot="$tmp/nojs.png" "$page"   # for .svx, multi-file diffs and ::: files
for shot in desktop narrow dark nojs; do [ -f "$tmp/$shot.png" ] || continue; w=1280; [ $shot = narrow ] && w=520; magick "$tmp/$shot.png" -trim +repage -crop ${w}x1500 +repage "$tmp/$shot-%d.png"; done
```

A tall screenshot shrinks when viewed whole, so inspect every slice, then `rm -rf "$tmp"`. Check:

- Layout, typography, custom SVGs, diagrams and widgets are crisp and unclipped at both desktop (`1280px`) and narrow (`520px`) widths, and legible in dark mode.
- Nothing overflows horizontally at `520px` (tables and wide diagrams scroll inside their frame).
- Interactive `.svx` widgets, animations and controls render a useful initial state without JavaScript and behave cleanly with it on.
- Factual claims, numbers and citations (when used) are accurate and grounded.
- Prose reads naturally for its audience (no AI filler or em dashes).
