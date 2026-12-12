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

## Trace a request

[ArchitectureDiagram](../app/src/lib/components/ui/architecture-diagram/architecture-diagram.svelte) from `$ui/architecture-diagram` lets a reader inspect a service or trace calls through it. See [ExportPath.svelte](../assets/cookbook/ExportPath.svelte) for two paths across the same diagram.

- Give each node an `id`, short `label`, `detail` and a unique zero-based `row` and `col` pair. Keep to three columns for phone layouts. Place connected nodes beside each other so straight arrows clear other boxes.
- Each edge needs `from`, `to` and a `label` explaining the request. Use `dashed: true` for a shortcut or optional branch and explain its meaning.
- Supply an ordered array of node IDs in `route`. Each consecutive pair needs a directed edge. Set `interval` in milliseconds per hop. Use `bind:active` for the selected node ID. An optional `controls` snippet can choose a route. Key the diagram by route choice to reset playback on change.

Use D2 for a larger system or automatic layout. A diagram shows who talks to whom. To show parallel work and elapsed time, use the waterfall.

## Account for elapsed time

[Waterfall](../app/src/lib/components/ui/waterfall/waterfall.svelte) from `$ui/waterfall` takes `spans` with unique `id`, `label`, nonnegative `start` and `duration`, plus optional `detail` and `dependsOn` IDs. Measure all starts from the same origin. The total is the latest finish. Two simultaneous downloads overlap even when their durations differ.

Set `label` and `unit` (defaults to ms). For comparable plots, give them a common `max` covering the longest run. Bind `active` to an ID to connect the selected row to other evidence. The lighter bars mark direct prerequisites. Supply those from the trace. Timing alone cannot establish a dependency.

## Try an event

[StateMachine](../app/src/lib/components/ui/state-machine/state-machine.svelte) from `$ui/state-machine` takes `states` with `id`, `label` and optional `detail`, plus `transitions` with `from`, `event` and `to`. Use unique event names within each state. Set `initial` to the starting ID and initialize any bound `value` to the same ID. The controls expose only available events, with undo and reset for exploration. `ontransition(edge)` reports forward events. Use `bind:value` for views that must also follow undo or reset.

## Simulate a terminal

[Terminal](../app/src/lib/components/ui/terminal/terminal.svelte) from `$ui/terminal` accepts a list of exact commands. Each `commands` entry has a string `command` and an `output` string or a synchronous function returning a string. Keep the functions pure, local and safe to run during prerender. They can read bound state such as the job ID or selected image width. The component renders plain text. Never pass reader input to a shell, evaluator or network service.

Use `initial` to preview one command before the first interaction. Optional `label` and `prompt` identify the tool. The built-in `help` and `clear` commands are reserved. Up and Down recall previous entries. Tab completes an unambiguous prefix. The log keeps up to 50 responses for the current page session. When a real command is meant to be copied and run elsewhere, use a shell fence instead.
