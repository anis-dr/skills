# Technical explanations

[Run the image export](../assets/cookbook/explanations.html) or [read the example](../assets/cookbook/explanations.svx). The timing, job events and commands belong to a fictional image service. Use the interaction that answers the reader's question. A single variable in a paragraph may be enough.

## Let the reader change an assumption

[InlineVariable](../app/src/lib/components/ui/inline-variable/inline-variable.svelte) lives inside a sentence. Drag the value horizontally, tap it for precise controls or use the arrow keys. Bind one number in the parent. Derive the prose, figure and calculation from it. Use a labeled field instead when several settings need to be compared.

```svx
<script lang="ts">
  import { InlineVariable } from "$ui/inline-variable";
  let widthPx = $state(1200);
  const heightPx = $derived(widthPx * 2 / 3);
</script>

<p>At <InlineVariable label="Output width" min={300} max={2400} step={300} unit="px" bind:value={widthPx}/> wide, the image is {heightPx} pixels tall.</p>
```

Use a positive step that divides the range. An optional `onchange(next)` fires on edits. Keep the sentence grammatical at both bounds. The [preview](../assets/cookbook/ExportPreview.svelte) renders both images on the same scale.

## Walk through code

[CodeWalkthrough](../app/src/lib/components/ui/code-walkthrough/code-walkthrough.svelte) from `$ui/code-walkthrough` shows the effect of each step. Give it a source string in `code`, an optional `filename` and a `steps` array. Each entry has `lines` (one-based line numbers), `text` and optional `values` (a snapshot of named strings, numbers, booleans or nulls). Omitted variables show a dot. Bind the zero-based `step` to drive a second illustration.

The source is displayed as text. Compute snapshots from the same inputs as the figure. Repeated steps can revisit a line in a loop. Keep ordinary code and diffs in Markdown fences.

Choose the example by what the reader can change. For a fixed algorithm, step through its variables here. To see which line fails when a request times out, pair an [execution trace with a failure selector](systems.md). To let readers change the retry policy itself, give them [one editable expression](product.md).

## Trace a request

Start with a [D2 drawing](diagrams.md). Show what causes the branch directly on the arrow. The [export path](../assets/cookbook/export-path.d2) gives a stored file and a new job different routes. The reader can see the shortcut before pressing Trace.

For a fixed walkthrough use [read steps](diagrams.md#key-and-read-steps). For route selection or playback, import the drawing into [ArchitectureDiagram](../app/src/lib/components/ui/architecture-diagram/architecture-diagram.svelte) from `$ui/architecture-diagram`. See [ExportPath.svelte](../assets/cookbook/ExportPath.svelte).

- Pass `diagram`, an ordered `route` of D2 node IDs and a `details` object. Give each selectable node a sentence under its ID. A key like `"api -> file"` overrides the destination sentence while stepping through that edge. Each pair of consecutive IDs must have a directed arrow.
- The selected path lights up before playback. Trace follows the compiled arrow and selects each node when the stroke reaches it. Pause holds the stroke mid-hop. Next hop moves straight to the destination, and reduced motion steps between nodes. Inspecting a node stops the trace. Use `bind:active` for the selected ID, `interval` for milliseconds per hop and `values` for live second lines. Put the route choice in the `controls` snippet. Changing the route restarts the trace at its first node.
- When migrating a previous trace, move the labels and edges into D2. Remove `row` and `col`. Keep the explanations in `details`. Draw one stable layout for the alternatives.

## Account for elapsed time

[Waterfall](../app/src/lib/components/ui/waterfall/waterfall.svelte) from `$ui/waterfall` takes `spans` with unique `id`, `label`, nonnegative `start` and `duration`, plus optional `detail` and `dependsOn` IDs. Measure all starts from the same origin. The total is the latest finish. Two simultaneous downloads overlap even when their durations differ.

Set `label` and `unit` (defaults to ms). For comparable plots, give them a common `max` covering the longest run. Bind `active` to an ID to connect the selected row to other evidence. The dashed line marks the selected start. Hatched bars show direct prerequisites. A thin line connects an early finish to the selected start. Supply dependencies from the trace. Timing alone cannot establish a dependency.

## Explore a state machine

Use [StateMachine](../app/src/lib/components/ui/state-machine/state-machine.svelte) when an event changes what the reader can do next. It runs XState locally. Put the domain rules in the model. The chart, history and playback all use the same transitions.

Import the D2 file as `diagram` and pass it to `<StateMachine {diagram} {states} {transitions} initial="queued"/>`. Pair [the export model](../assets/cookbook/explanations.svx) with [its diagram](../assets/cookbook/export-job.d2). The model decides which events are possible. The SVG highlights the current states and available arrows. Tapping a highlighted arrow sends its event. The shared controls also work when two events share an arrow.

- **State IDs.** Give each state a unique `id`, short `label` and optional `detail`. Use the ID in D2. For a nested target set `diagramId` to its full path, for example `staging.stored`. Draw each `from -> to` and any automatic joins. Omit `diagram` for a list of actions when the reader only needs the controls.
- **Rules.** A transition names `from`, `event` and `to`. Keep `context` small. Its keys appear as labels. A pure `guard(context)` returns a boolean. Explain a refused action in `blocked`. A pure `update(context)` returns changed fields. Keep values primitive so history stays intact.
- **Conditional destinations.** For the same event in the same state, put guarded alternatives first and a fallback last. XState takes the first match. In the export example, `Fail` leads to `retryable` while `Retries === 0` and to the final state `failed` after the retry. Keep both outcomes visible and make only the legal path actionable.
- **Concurrent work.** Give a parent its own `states` and an `initial` child ID. For independent regions, set `type: "parallel"` on their parent and give each region its own initial child. Mark completed children with `type: "final"`. A parent’s `done` names the target reached once all its regions finish. IDs are unique across the tree. See [the release race](../assets/showcase/publish.svx).
- **Playback.** Each optional scenario supplies a `label` and an ordered list of event names in `events`. Play starts at the beginning. Pause and resume preserve the cursor. The default `interval` is 1200 ms. Selecting a history entry restores its context. Sending a new event from there replaces the later branch.
- **Linked views.** Initialize `bind:value` with the starting ID for a flat machine. For a hierarchy, use `onchange({ active, context, event })` to follow the active leaf IDs and context on advances, rewinds and resets. `ontransition(edge)` reports forward edges only. Use explicit events to simulate timeouts and responses. This viewer never needs a running service.

## Simulate a terminal

[Terminal](../app/src/lib/components/ui/terminal/terminal.svelte) from `$ui/terminal` accepts a list of exact commands. Each `commands` entry has a string `command` and an `output` string or a synchronous function returning a string. Keep the functions pure, local and safe to run during prerender. They can read bound state such as the job ID or selected image width. The component renders plain text. Never pass reader input to a shell, evaluator or network service.

Use `initial` to preview one command before the first interaction. Optional `label` and `prompt` identify the tool. The built-in `help` and `clear` commands are reserved. Up and Down recall previous entries. Tab completes an unambiguous prefix. The log keeps up to 50 responses for the current page session. When a real command is meant to be copied and run elsewhere, use a shell fence instead.
