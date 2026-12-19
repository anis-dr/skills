---
name: folio
description: "Write and build one self-contained HTML page from Markdown or Markdown with Svelte. Use when the user wants a shareable HTML page for an announcement, blog post, essay, interactive explainer, technical deep dive, handoff, runbook or report, or a nicer view of existing Markdown. Also provides inline design guidance to callers. Supports custom layouts, live examples, math notation, function plots, diagrams, code, diffs and citations. For a PDF use technical-pdf instead."
---

# Folio

When a caller asks for **inline design guidance**, use only the design principles in [art direction](references/art-direction.md) and [interaction design](references/interaction-design.md). Draw the part that does the work. Keep the control beside its result. Compare runs at the same scale and drive playback from one clock. Adapt the examples to native HTML controls, SVG, CSS and JavaScript. Raw HTML has no Svelte compiler or `$ui` imports. Return to the caller for rendering and skip the document workflow below.

For a document, build one HTML file the reader can open offline. Follow the user's brief, voice and source material. Invent the form when none is specified. A launch can give readers a working tool. A deep dive can spend an entire page on one line of code.

## What does the reader need?

Form a brief privately from what the user gave you. Picture who opens the page, what they already know and why they came. Choose the idea worth taking away and what the reader should experience along the way. Let that choice shape the opening, the medium and where to stop. Keep the brief out of the deliverable.

For instance, a photographer can [reframe a panorama and save three slides](assets/showcase/split-frame.svx). An engineer responsible for the same feature can [count eleven pixels and prove the cuts line up](assets/showcase/eleven-pixels.md). A launch for developers might do both. Choose the questions below that help with this piece.

- **What should the reader be able to do, decide or see?** Lead with what changed, the action to take, the evidence for a decision or a scene worth staying with. [Editorial judgment](references/editorial-judgment.md) has examples of where to stop and what to cut.
- **Whose view matters?** Choose the subject the reader recognizes. Two passengers can hold tickets for the same seat while the passenger list shows one name. Show the tickets first if the question is what went wrong. Start at the database write if the reader is reviewing the fix.
- **How far should the explanation go?** A reader may need a result, the rule behind it, a counterexample or a proof. For a reference, make the answer easy to find again. For [practice](references/technical-storytelling.md#when-the-reader-needs-practice), let the reader predict an outcome, try it, see why it happened and apply the idea to a fresh case.
- **What would make it clear?** A still can keep two outcomes visible at once. In [Night Swim](assets/showcase/night-swim.svx), crossing the waterline changes the music. [Art direction](references/art-direction.md) covers photography, drawing, type, scale and composition. Choose a visual idea specific to this subject.

Keep the user's facts separate from invented examples. Give measurements their units, scope and time window. Distinguish observation, inference and simulation. Link primary evidence near a claim or use [citations](references/citations.md). Borrow a technique from an example only when it helps. Keep fictional names, dates and release claims out of the user's work.

## Compose the page

Use Markdown (`.md`) for prose, tables, still graphics, [code and diffs](references/code.md) or [D2 diagrams](references/diagrams.md). Use `.svx` for custom Svelte components and live state. Keep prose in Markdown. Both formats allow custom layouts. See [page syntax](references/syntax.md) for frontmatter, raw HTML and built-in blocks.

- For a single visual, set the frontmatter `title` for the browser and omit the Markdown `#` heading to skip the masthead. Lead with the visual and a visible label. Keep only the controls and caption the reader needs. For the [two writers](assets/showcase/RuntimeRace.svelte), try "Rewind to step two. What did each worker read?"
- For a full document, use a `#` title and set `date: YYYY-MM-DD` once when creating a page. Preserve an existing document's known date or omit it if unknown. The masthead shows an anonymous mark at the left and the date beside the theme switch. Set `logo` to a local image or `false` to hide it. Add `brand` on request. For a custom opening set frontmatter `title` and omit the Markdown title.
- Start with the [house typography and theme tokens](assets/style.css). Align related elements. Widen a figure if that keeps it legible, then return to the reading column. Use `width: wide` for a whole page.
- When a reader needs to recognize a service or resource, use the [icon catalog](assets/cookbook/icons.html). The [same names](references/diagrams.md#icons-and-logos) work in D2 and Svelte. Keep labels specific. A bucket named “Originals” tells a different story from the Amazon S3 service.
- Read the title, first paragraph and first visual together. Cut repeated facts, filler metadata, audience labels and narration about the page. Replace "Notice two things" with the observation. Avoid em dashes.

## When math explains the idea

Start with the question the equation answers. Define the symbols, work through a concrete case and explain what the result means. Show why a step is valid when it changes the domain or relies on an assumption. Use `$f(x)=x^2$` in a sentence or `$$` on separate lines around a derivation. Both work in `.md` and `.svx`.

See [writing with math](references/math.md) for notation, worked examples and live equations. When the reader can learn by varying an input, connect `Equation` and `FunctionPlot` to the same value. In the [slope example](assets/cookbook/math.svx), moving a point changes the line and the calculation together.

## When relationships matter

Default to [D2](references/diagrams.md) for architecture, request paths, dependencies, sequences and state machines, including small interactive ones. Let D2 place the nodes and route the arrows. Avoid hand-positioned grids of boxes. Label each branch with the condition that changes the outcome. Keep the failure path, ownership boundary or dependency the reader needs to reason about. Split a crowded picture by question.

Use a D2 fence for a still or guided reading. For a [live diagram](references/diagrams.md#interactive-diagrams), import a sibling `.d2` file into Svelte and drive the SVG with the model. Use a timeline for elapsed time or a product screen for what a user saw. A short sequence with no branch may need only a sentence.

## When a reader can try something

For a technical visualization, draw the part that does the work. In the [five runtime comparisons](assets/showcase/runtime.svx), a reader can stop both builds at 64 seconds or rewind two writes to see why both workers read 20. Use [one clock and aligned views](references/interaction-design.md#compare-two-runs) when the difference depends on timing. [Watch a complete run](references/interaction-design.md#watch-a-complete-run) before handing it over.

Show what changes after one action. When something travels, [show who has it](assets/showcase/SendTimeline.svelte) and update each side on arrival. When a reader changes a setting, [hold the scale steady](assets/cookbook/traces.svx) so unchanged work keeps its size. Give each choice one control, keep the result nearby and leave essential experiments visible. Put optional details in a [shared accordion](references/interactions.md#optional-notes). A single note needs no outer dividers.

Use the [component catalog](references/components.md) to choose by reader action. Look up only the guide or source you need. Import shared controls from `$ui/*` for familiar gestures. Use Svelte 5, SVG, Canvas or CSS for subject-specific visuals. The library works offline. The [interaction design guide](references/interaction-design.md) covers motion, layout stability and touch.

| To let the reader… | Working code and examples |
|---|---|
| Change a value or compare two runs | [Compose controls](references/interactions.md) |
| Inspect a photograph, compare views or follow a scene | [Visual stories](references/storytelling.md) |
| Crop a photo, resize panels or choose a color | [Postcard editor](references/studio.md) |
| Search a list, explore nested timings, mention an item or change the order | [Print trace](references/interactions.md#inspect-a-trace) |
| Replay a product action or try a different implementation | [Product changes](references/product.md) |
| Follow a request, account for time or explore possible events | [Code, timing and state](references/explanations.md) |
| Reorder requests, lose a reply or examine the resulting records | [System experiments](references/systems.md) |
| Explore a pattern, test a scenario or inspect rows | [Data](references/data.md) |
| Pin comments anywhere, quote text or code and collect an unsent draft | [Review notes](references/components.md#review-notes) |

Bundle scripts and assets in the HTML. Interactive pages can rely on JavaScript. Scriptless support and testing are optional. Seed simulations so the initial view stays steady as the page loads. For requested personal state such as checklists, use a document-specific storage key, handle blocked storage and say that progress stays on that device.

## Build and verify

1. Call the Skill tool with "scratchpad" for a new document. Write `.scratchpad/<slug>/<slug>.md` or `.svx` unless the user or calling skill specified a location. For a requested `compare.html`, write `compare.md` or `compare.svx` in that folder. Keep imported components, local assets and any cited `.bib` beside it. For an existing document edit the source in place and refresh affected facts, links and states.
2. Run `bun <skill-dir>/scripts/build.ts <source>` with the path to the `.md` or `.svx` file. [The builder](scripts/build.ts) writes HTML beside the source. It needs Bun and installs its app dependencies on first use. D2 fences also need the D2 CLI with TALA. See the [walkthrough](assets/cookbook/how-to.md) or [build diagnostics](references/troubleshooting.md) as needed. Fix errors at the reported file and line, then rebuild.
3. Add `--verify` to the build command for [automated offline checks](references/verification.md) at 1280, 520, 390 and 375 CSS pixels in both themes. For interactive pages, pass a checks file that exercises the main action and asserts the result. Inspect the rendered page headlessly at those widths. Confirm the actual viewport width. Check light and dark themes, wrapping, alignment, legible labels and page overflow. Allow local scrolling for a wide table, diagram or equation. Keep the user's screen undisturbed.
4. For interactive pages, try the main action at both phone widths. Check touch, rapid changes, intermediate states, replay and reset where applicable. Watch for moving controls, clipped digits and obscured data. Confirm the results against the text. Fix and recheck.
5. For public web posts, also check keyboard operation, focus order and visibility, screen reader labels, contrast and reduced motion. Give essential visual information a text equivalent.
6. Open the file offline to catch missing dependencies. Recheck claims, links and citations. Give the user the HTML path and keep the editable source beside it. Mention any check you couldn't perform.

## Specialist help

- For measurements and evidence, call the Skill tool with "principles". For uncertain runtime behavior, call the Skill tool with "verify-this". For formal documentation, call the Skill tool with "technical-writing".
- Before choosing or drawing a diagram, call the Skill tool with "diagram-rules". For D2 syntax, call the Skill tool with "d2" and consult [house.d2](assets/house.d2). If "d2" isn't installed, ask the user to run `npx skills add benjaminwestern/google-engineer-skills --skill d2`, then continue.
- Only when editing the shared stylesheet, call the Skill tool twice, for "apple-design" and "emil-design-eng". Also call the Skill tool with "craft-design-engineering" for that work. If "craft-design-engineering" isn't installed, ask the user to run `npx skills add gustavo-fior/craft --skill craft-design-engineering`, then continue.
