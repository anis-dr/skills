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

## Choose a direction

For a tough edit, consult [editorial judgment](references/editorial-judgment.md). To explain why a design works, see how [technical storytelling](references/technical-storytelling.md) follows one familiar action through a failure and a fix. For visual identity or a hands-on experiment, see [art direction](references/art-direction.md) or [interaction design](references/interaction-design.md).

Study the closest example only if it helps. The reader’s question determines how much to write and what to draw. You can invent a different format entirely. Keep the examples’ fictional publishers, facts and release claims out of the user’s work.

| Piece | Decision worth studying | Source |
|---|---|---|
| [Print the whole roll](assets/showcase/contact-sheet.html) | One marked frame shows what a contact sheet is for. The announcement ends with the menu command. | [Post](assets/showcase/contact-sheet.svx) · [Illustration](assets/showcase/ContactSheet.svelte) |
| [Introducing Undo Send](assets/showcase/undo-send.html) | Give the reader a missing attachment and ten seconds to act. | [Post](assets/showcase/undo-send.svx) · [Demo](assets/showcase/Flight.svelte) |
| [What happens when you click Send?](assets/showcase/send.html) | A check mark changes in a quiet chat. The reader can open the transaction code after seeing a duplicate. | [Article](assets/showcase/send.svx) · [Playback](assets/showcase/SendTimeline.svelte) |
| [The one write that publishes a release](assets/showcase/publish.html) | Trace a stale reader from a URL change through a statechart to a conditional database write. | [Article](assets/showcase/publish.svx) |
| [The server came back](assets/showcase/recovery.html) | Separate the trace, the counterfactual and what remains unknown after 16 seconds. | [Report](assets/showcase/recovery.svx) · [Simulator](assets/showcase/RetryLab.svelte) |
| [Why retries collide](assets/showcase/why-retries-collide.html) | Share one clock across two plots so a small timing difference is visible. | [Article](assets/showcase/why-retries-collide.svx) · [Plots](assets/showcase/Retries.svelte) |
| [The hours of an island](assets/showcase/tides.html) | Let the reader move time in a landscape. Leave the ending to the story. | [Essay](assets/showcase/tides.svx) · [Scene](assets/showcase/Causeway.svelte) |

## Compose the page

Use Markdown (`.md`) for static pages, including code, diffs, tables, SVG and D2. Choose `.svx` for live behavior or a custom Svelte component. Keep prose in Markdown wherever possible. Look up [page syntax](references/syntax.md), [diagrams](references/diagrams.md), [code and diffs](references/code.md) or [citations](references/citations.md) as needed.

- **Masthead.** Use a single `#` title. For a new page set `date: YYYY-MM-DD` to the actual creation date in frontmatter. Keep that date across edits. When converting existing material preserve its known date or omit it if unknown. The header shows a small anonymous mark on the left and the date beside the theme switch on the right. Set `logo` to a local image path to replace the mark, or `false` to hide it. Add `brand` only when the user wants a name. Keep identities anonymous by default.
- **Title and opening.** A title and the first paragraph often suffice. Add a `lede` if it advances the story. Reserve extra metadata or statistics for information the reader will use. Never fill header slots for symmetry. For a fully custom opening, supply frontmatter `title` and omit the Markdown `#`.
- **Layout.** Start with the house sans, light and dark colors, spacing and shared column in [style.css](assets/style.css). Align headings, prose, tables, figures, captions, code and controls to the same edges. Use `width: wide` for a whole page that needs it. Depart deliberately when the content benefits, such as a timeline that needs a wider span to keep labels legible. Rejoin the reading column afterwards. Keep the built-in contents and Sources styling when using them.

## Show the mechanism

Choose each visual for the question it answers. A table helps compare exact values, a diff isolates a change, and a custom SVG can explain where something moves. Use D2 for a connected system when automatic layout suits it. A static illustration or a sentence can do the whole job.

For an interaction, start with what the reader can try and what they will see change. In a chat, show the message. When two people book the last seat at once, let the reader see both screens. Show IDs, versions and exact timings when the reader needs them to answer a question. A familiar action should make sense before the reader studies the implementation.

Use the local interaction guides to find a technique. Read only the relevant component and design the figure around this document's subject. Import from `$ui/*` directly. These cookbooks demonstrate independent techniques. Pick only the parts the story needs. The examples work offline without a registry, account or external design tool.

| Reader's task | Local guide | Working example |
|---|---|---|
| Adjust a parameter, compare runs or inspect records | [Composition and controls](references/interactions.md) | [Print shop](assets/cookbook/cookbook.html) |
| Follow code, trace a request, inspect timings or trigger an event | [Technical explanations](references/explanations.md) | [Image export](assets/cookbook/explanations.html) |
| Book the last seat from two screens, then try the same race with a safeguard | [System simulations](references/systems.md) | [Seat booking](assets/cookbook/systems.html) |
| Try a feature, compare images or follow a visual story | [Product storytelling](references/storytelling.md) | [Ridge walk](assets/cookbook/storytelling.html) |
| Replay a recording, edit one expression or follow a change across two screens and several code revisions | [Product demonstrations](references/product.md) | [Café order](assets/cookbook/product.html) |
| Explore a series, distribution, timeline, scenario or dataset | [Data exploration](references/data.md) | [Ferry departures](assets/cookbook/data.html) |

- **Show a useful first state.** A reader opening a file from Slack should see the result or be able to try the main action immediately. Put controls beside their effect. Keep the main explanation, experiments and their outcomes visible under normal headings. For optional implementation notes, use the [shared accordion](references/interactions.md#optional-notes) from `$ui/accordion`.
- **Give each choice one control.** Let a single selector drive every related view. Derive marks, counts, labels and comparisons from the same data. Distinguish running counts from final totals. Identify which settings a claim in the prose assumes and let the reader restore them.
- **Draw the subject first.** Use custom Svelte 5, SVG, Canvas or Tailwind for the subject. Keep backgrounds quiet behind small changes. Reuse the bundled controls for familiar actions, including `Button` from `$ui/button` and `Playback` from `$ui/playback` for play, pause, replay and scrubbing. A default `Button` is solid and neutral. Use `variant="primary"` for a deliberate accent and `outline` or `ghost` for quieter actions. Save tinted badges such as `warning-light` for meaningful states. Skip decorative icons, nested cards and instructions that repeat labels.
- **Keep the layout steady.** Reserve room for the longest label and changing digit counts. Use tabular numerals for counters. Keep chart labels legible at their rendered phone size, usually at least 12 CSS pixels. Lay out labels in HTML or adapt the plot to its container before shrinking an entire SVG.
- **Make changes easy to follow.** Show press, selection and progress immediately. Use motion to connect an action with its consequence. Let the reader pause, scrub or replay a sequence when timing matters. Keep the controls in place throughout. For state machines, show the available events, explain blocked paths and let readers return to a decision.

Interactive pages can rely on JavaScript. Bundle scripts and assets in the HTML so the page works offline. A separate fallback and testing with JavaScript disabled are optional. Seed simulations so the initial view stays steady as the page loads.

For requested personal state such as checklists or reading progress, use a document-specific local storage key, handle blocked storage and make clear that progress stays on that device.

## Build and verify

1. Call the Skill tool with "scratchpad" for a new document. Write `.scratchpad/<slug>/<slug>.md` or `.svx`, keeping imported components, local assets and any cited `.bib` beside it. For an existing document edit the source in place and refresh affected facts, links and states.
2. Run `bun <skill-dir>/scripts/build.ts .scratchpad/<slug>/<slug>.md` or the corresponding `.svx` command. [The builder](scripts/build.ts) needs Bun and installs its app dependencies on first use. D2 fences also need the D2 CLI with TALA. See the [walkthrough](assets/cookbook/how-to.md) or [build diagnostics](references/troubleshooting.md) as needed. Fix errors at the reported file and line, then rebuild.
3. Inspect the built HTML headlessly at 1280, 520, 390 and 375 CSS pixels. Confirm the actual viewport width. Check light and dark themes, wrapping, alignment, legible labels and page overflow. Allow local scrolling for a wide table or diagram. Keep the user's screen undisturbed.
4. For interactive pages, try the main action at both phone widths. Check touch, rapid changes, intermediate states, replay and reset where applicable. Watch for moving controls, clipped digits and obscured data. Confirm the results against the text. Fix and recheck.
5. For public web posts, also check keyboard operation, focus order and visibility, screen reader labels, contrast and reduced motion. Give essential visual information a text equivalent.
6. Open the file offline to catch missing dependencies. Recheck claims, links and citations. Give the user the HTML path and keep the editable source beside it. Mention any check you couldn't perform.

## Specialist help

- For measurements and evidence, call the Skill tool with "principles". For uncertain runtime behavior, call the Skill tool with "verify-this". For formal documentation, call the Skill tool with "technical-writing".
- To choose a visual, call the Skill tool with "show-me". For architecture diagrams, call the Skill tool with "diagram-rules". For D2 syntax, call the Skill tool with "d2" and consult [house.d2](assets/house.d2). If "d2" isn't installed, ask the user to run `npx skills add benjaminwestern/google-engineer-skills --skill d2`, then continue.
- Only when editing the shared stylesheet, call the Skill tool twice, for "apple-design" and "emil-design-eng". Also call the Skill tool with "craft-design-engineering" for that work. If "craft-design-engineering" isn't installed, ask the user to run `npx skills add gustavo-fior/craft --skill craft-design-engineering`, then continue.
