---
name: folio
description: "Write and build one self-contained HTML page from Markdown or Markdown with Svelte. Use when the user wants a shareable HTML document, announcement, blog post, essay, interactive explainer, technical deep dive, handoff, runbook, report, or a nicer view of existing Markdown. Supports custom layouts, live examples, diagrams, code, diffs and citations. For a PDF use technical-pdf instead."
---

# Folio

Give the reader one HTML file they can open offline. The user chooses the subject, voice, format and depth. A post can be a few sentences. A technical explanation can follow one request through every layer of a system. Start with a blank page unless the user gave you a draft or a layout to follow.

## Write for this reader

Work out what the reader came to learn, decide or do. Use that to choose the opening and where to stop. Keep the planning to yourself.

- **Open with substance.** Put the change, problem, observation or answer where the reader can find it immediately. An announcement can show a familiar moment, what the person can now do and when it is available. Use the actual release details. Leave unknowns out or ask when they matter.
- **Earn the detail.** When explaining a mechanism, follow a specific input, show what happens at the decisive step and trace the consequence. If a choice is subtle, change one condition and show where the outcomes diverge. Give the reader the exact code, timing, data, edge cases and tradeoffs needed to check the explanation. Keep a long argument in the body when the reader needs it.
- **Let the subject set the structure.** A technical decision may need the failure, the evidence and the alternatives on the first screen. Skip the opening anecdote or demo if it delays that answer. When several mechanisms interact, explain each in its own terms and show how the output of one becomes the input to the next.
- **Keep claims honest.** Distinguish observations from examples, models and predictions. Give a measurement its units, scope and conditions. Say what the example leaves out when that changes the conclusion. Link primary evidence near the claim or use Folio citations for a bibliography.
- **Edit before building.** Read the title, opening and first visual together. Delete repetitions. Cut audience labels, throat-clearing, commentary about the document and headings that only announce a section's importance. Replace “Notice two things” with the observation. Let a date stand on its own. End when the reader has the answer or knows what to do. Avoid em dashes.

## Two pieces to study

Read the relevant source and inspect its rendered page when useful. Borrow the judgment behind the piece. Its brand, opening, sequence of sections and layout belong to that story.

- [Introducing Undo Send](assets/showcase/undo-send.html) ([source](assets/showcase/undo-send.svx), [demo](assets/showcase/Flight.svelte)) gives the reader a reason to try Undo. The missing attachment makes the ten-second window tangible. Three short paragraphs cover the behavior and default.
- [Why retries collide](assets/showcase/why-retries-collide.html) ([source](assets/showcase/why-retries-collide.svx), [simulation](assets/showcase/Retries.svelte)) starts with a surprising gap in traffic. Two plots share a clock so the reader can isolate the effect of jitter. The text explains the timing, the cost to the last phone and the assumptions behind this run.

These are the two quality references. Both use the same fictional publisher. Start fresh for other subjects. Look up [syntax and components](assets/examples/reference.md) as needed. The files in `assets/examples/` demonstrate builder features only.

## Compose the page

Use Markdown (`.md`) for static pages, including code, diffs, tables, SVG and D2. Choose `.svx` for live behavior or a custom Svelte component. Keep prose in Markdown wherever possible.

- **Masthead.** Use a single `#` title. For a new page set `date: YYYY-MM-DD` to the actual creation date in frontmatter. Keep that date across edits. When converting existing material preserve its known date or omit it if unknown. The header shows a small anonymous mark on the left and the date beside the theme switch on the right. Set `logo` to a local image path to replace the mark, or `false` to hide it. Add `brand` only when the user wants a name. Keep identities anonymous by default.
- **Title and opening.** A title and the first paragraph often suffice. Add a `lede` if it advances the story. Reserve extra metadata or statistics for information the reader will use. Never fill header slots for symmetry. For a fully custom opening, supply frontmatter `title` and omit the Markdown `#`.
- **Layout.** Start with the house sans, light and dark colors, spacing and shared column in [style.css](assets/style.css). Align headings, prose, tables, figures, captions, code and controls to the same edges. Use `width: wide` for a whole page that needs it. Depart deliberately when the content benefits, such as a timeline that needs a wider span to keep labels legible. Rejoin the reading column afterwards. Keep the built-in contents and Sources styling when using them.

## Show the mechanism

Choose each visual for the question it answers. A table helps compare exact values, a diff isolates a change, and a custom SVG can explain where something moves. Use D2 for a connected system when automatic layout suits it. A static illustration or a sentence can do the whole job.

For an interaction, start with what the reader can try and what they will see change. In a product announcement that might be the actual Undo action on a sent message. In a technical explanation it might be changing one assumption and seeing the effect on two plots.

Use the local interaction guides to find a technique. Read only the relevant component and design the figure around this document's subject. Import from `$ui/*` directly. The examples work offline without a registry, account or external design tool.

| Reader's task | Local guide | Working example |
|---|---|---|
| Adjust a parameter, compare runs or inspect records | [Composition and controls](references/interactions.md) | [Print shop](assets/cookbook/cookbook.html) |
| Follow code, trace a request, inspect timings or trigger an event | [Technical explanations](references/explanations.md) | [Image export](assets/cookbook/explanations.html) |
| Try a feature, compare images or follow a visual story | [Product storytelling](references/storytelling.md) | [Ridge walk](assets/cookbook/storytelling.html) |
| Explore a series, distribution, timeline, scenario or dataset | [Data exploration](references/data.md) | [Ferry departures](assets/cookbook/data.html) |

- **Show a useful first state.** A reader opening a file from Slack should see the result or be able to try the main action immediately. Put controls beside their effect. Keep necessary evidence visible. Tuck occasional settings, raw traces or a full comparison into a disclosure when they crowd the main idea.
- **Give each choice one control.** Let a single selector drive every related view. Derive marks, counts, labels and comparisons from the same data. Distinguish running counts from final totals. Identify which settings a claim in the prose assumes and let the reader restore them.
- **Draw the subject first.** Use custom Svelte 5, SVG, Canvas, native controls or Tailwind as the piece needs. The bundled shadcn-svelte controls in `$ui/*` handle familiar actions. A default `Button` is solid and neutral. Use `variant="primary"` for a deliberate accent and `outline` or `ghost` for quieter actions. Save tinted badges such as `warning-light` for meaningful states. Skip decorative icons, nested cards and instructions that repeat labels.
- **Keep the layout steady.** Reserve room for the longest label and changing digit counts. Use tabular numerals for counters. Keep chart labels legible at their rendered phone size, usually at least 12 CSS pixels. Lay out labels in HTML or adapt the plot to its container before shrinking an entire SVG.
- **Make changes easy to follow.** Show press, selection and progress immediately. Use motion to connect an action with its consequence. Let the reader pause, scrub or replay a sequence when timing matters. Keep the controls in place throughout.

Prerender a useful view, seed simulations so hydration preserves the result and hide unusable controls without JavaScript. Inline required assets. For requested personal state such as checklists or reading progress, use a document-specific local storage key, handle blocked storage and make clear that progress stays on that device. Keep the page independent of a server.

## Build and verify

1. Call the Skill tool with "scratchpad" for a new document. Write `.scratchpad/<slug>/<slug>.md` or `.svx`, keeping imported components, local assets and any cited `.bib` beside it. For an existing document edit the source in place and refresh affected facts, links and states.
2. Run `bun <skill-dir>/scripts/build.ts .scratchpad/<slug>/<slug>.md` or the corresponding `.svx` command. [The builder](scripts/build.ts) needs Bun and installs its app dependencies on first use. D2 fences also need the D2 CLI with TALA. Fix errors at the reported file and line, then rebuild.
3. Inspect the built HTML headlessly at 1280, 520, 390 and 375 CSS pixels. Confirm the actual viewport width. Check light and dark themes, wrapping, alignment, legible labels, page overflow and the view without JavaScript. Allow local scrolling for a wide table or diagram. Keep the user's screen undisturbed.
4. For interactive pages, try the main action at both phone widths. Check touch, rapid changes, intermediate states, replay and reset where applicable. Watch for moving controls, clipped digits and obscured data. Confirm the results against the text. Fix and recheck.
5. For public web posts, also check keyboard operation, focus order and visibility, screen reader labels, contrast and reduced motion. Give essential visual information a text equivalent.
6. Open the file offline to catch missing dependencies. Recheck claims, links and citations. Give the user the HTML path and keep the editable source beside it. Mention any check you couldn't perform.

## Specialist help

- For measurements and evidence, call the Skill tool with "principles". For uncertain runtime behavior, call the Skill tool with "verify-this". For formal documentation, call the Skill tool with "technical-writing".
- To choose a visual, call the Skill tool with "show-me". For architecture diagrams, call the Skill tool with "diagram-rules". For D2 syntax, call the Skill tool with "d2" and consult [house.d2](assets/house.d2). If "d2" isn't installed, ask the user to run `npx skills add benjaminwestern/google-engineer-skills --skill d2`, then continue.
- Only when editing the shared stylesheet, call the Skill tool twice, for "apple-design" and "emil-design-eng". Also call the Skill tool with "craft-design-engineering" for that work. If "craft-design-engineering" isn't installed, ask the user to run `npx skills add gustavo-fior/craft --skill craft-design-engineering`, then continue.
