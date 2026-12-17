# Composing an interaction

Start with a sentence you can check. “With two workers, the last two jobs finish together.” Draw what the sentence describes. Let the reader move the clock to the instant that proves it. If a static drawing already answers the question, stop there.

[Open the five print shop examples](../assets/cookbook/cookbook.html) or read the [page source](../assets/cookbook/cookbook.svx). Each example is a standalone Svelte 5 file. For a similar problem, adapt just the relevant file beside the document and replace its data and drawing. Keep the prose in the document.

Choose the [component that fits the question](components.md). The recipes below show how to combine controls and share state.

```svx
<script lang="ts">
  import Dispatch from "./Dispatch.svelte";
</script>

<Dispatch />
```

## Choose the interaction

| The reader wants to… | Start with | Keep | Leave out when… |
|---|---|---|---|
| Try a feature | [Print.svelte](../assets/cookbook/Print.svelte) | A real action on a recognizable object. Here the downloaded poster uses the exact inks the reader picked. | A date, short description or screenshot settles the question. |
| Follow an algorithm | [Search.svelte](../assets/cookbook/Search.svelte) | Positions stay fixed. One step moves the probe, narrows the search and changes the explanation together. | The order of steps has no bearing on the result. |
| Find a limit | [Queue.svelte](../assets/cookbook/Queue.svelte) | A parameter the reader can change, a visible threshold and the arithmetic behind the selected bar. | The data can't support a prediction. Show the observations instead. |
| Compare two runs | [Dispatch.svelte](../assets/cookbook/Dispatch.svelte) | One input, a common scale and a single clock. Only the worker count changes. | A small table tells the whole story. |
| Locate a delay | [Trace.svelte](../assets/cookbook/Trace.svelte) | A sequence of events, a breakdown of the selected interval and exact values behind each row. | There is only one event or the details repeat the summary. |

A product demo can take the entire opening. A trace can sit halfway through an argument. These files demonstrate individual techniques. The page that holds them is a catalog.

## Local controls

Import named components from their own directories. The builder follows these imports and includes the styles they use. Put state shared by multiple views in their nearest common parent. Derive every readout from that state. Keep continuous input immediate and reserve transitions for discrete changes.

```svelte
<script lang="ts">
  import { Frame } from "$ui/frame";
  import { NumberField } from "$ui/number-field";
  import { Counter } from "$ui/counter";

  let sheets = $state(12);
</script>

<Frame>
  {#snippet header()}
    <NumberField bind:value={sheets} min={1} max={50} label="Sheets" />
  {/snippet}
  <Counter value={sheets * 4} digits={3} /> tickets at four per sheet
</Frame>
```

### Set the edges

- [Frame](../app/src/lib/components/ui/frame/frame.svelte) (`$ui/frame`) takes a body and optional `header` and `footer` snippets. Set `inset={false}` for a full-width table, illustration or comparison. Skip the frame around a drawing that already has a natural edge.
- [Toolbar](../app/src/lib/components/ui/toolbar/toolbar.svelte) (`$ui/toolbar`) places its children together and an optional `end` snippet at the far edge. It wraps on small screens. For a group of commands, give it a `label` and use `ToolbarButton`, `ToolbarLink`, `ToolbarInput` and `ToolbarSeparator` from the same module. Arrow keys move between commands. Omit the label for a plain layout whose children keep their own Tab stops.
- [Compare](../app/src/lib/components/ui/compare/compare.svelte) (`$ui/compare`) takes two `labels` and the snippets `first` and `second`. Pass two formatted strings in `readouts` for changing values beside the labels. Panes share a heading row and stack at 540 px or less. Set `compact` to keep short [paired drawings](../assets/showcase/RuntimeOps.svelte) side by side on phones. Check both states at the smallest width. Give comparable quantities the same units and range.

### Change one thing

- [Segmented](../app/src/lib/components/ui/segmented/segmented.svelte) (`$ui/segmented`) takes `label`, `options` with string `value` and `label`, and `bind:value`. Use short, mutually exclusive choices. For long lists use `$ui/select`. For different content panels use `$ui/tabs`.
- [NumberField](../app/src/lib/components/ui/number-field/number-field.svelte) (`$ui/number-field`) takes `bind:value`, `label`, `min`, `max`, optional positive `step` and `unit`. Match the bounds to the step. Type a number and press Enter, use the buttons or drag the label. For a rough position on a continuum use `$ui/slider`.
- [Stepper](../app/src/lib/components/ui/stepper/stepper.svelte) (`$ui/stepper`) takes short `steps` and a zero-based `bind:value`. A step should reveal a change the reader can explain. For events at specific times use a timeline.
- [Playback](../app/src/lib/components/ui/playback/playback.svelte) (`$ui/playback`) takes a positive `duration`, `bind:value` in seconds and optional `bind:playing`, `speed`, scrub `step`, `label` and `format(seconds)`. Use `startLabel` for an action like “Book” at time zero. Pausing mid-run still offers Play. Initialize the value to the duration to open on the result. For a new run, stop playback and update the time together. Use one clock across views. The clock pauses when the document is hidden. For a short demonstration, `autoplay` starts one pass from zero when the figure comes into view. Add `loop` to hold the result briefly and repeat while visible. This mode allows fractional scrubbing and uses `step` for arrow keys. A manual pause or seek ends automatic repetition. Reduced motion keeps the initial frame until the reader presses Play or Replay.

### Read the result

- [BarChart](../app/src/lib/components/ui/bar-chart/bar-chart.svelte) (`$ui/bar-chart`) takes `label`, ordered `points` with a short `label`, nonnegative `value` and optional `annotation`, plus `unit`, `limit`, `max` and zero-based `bind:active`. Hover, tap or drag across the plot to inspect a sample. Hatching marks the excess above the limit. Set `blocks` for small whole counts to draw one layer per item, as in the [print queue](../assets/cookbook/Queue.svelte). The scale includes the largest value. For comparisons supply a common maximum covering both sets. Keep the selected index in bounds when replacing points.
- [Counter](../app/src/lib/components/ui/counter/counter.svelte) (`$ui/counter`) takes a number in `value`. Reserve integer places with `digits`, choose decimal places with `precision` and optionally append a `unit`. Use ordinary tabular text for a continuously changing clock.
- [Timeline](../app/src/lib/components/ui/timeline/timeline.svelte) (`$ui/timeline`) takes `events` with `time`, `label` and optional `detail`. Bind the zero-based selection with `bind:value`. [Inspector](../app/src/lib/components/ui/inspector/inspector.svelte) (`$ui/inspector`) pairs a `title` and optional string `value` with a custom body. Show what happened between timestamps, how much of a total it explains or what evidence backs the claim.
- [ExpandableTable](../app/src/lib/components/ui/expandable-table/expandable-table.svelte) (`$ui/expandable-table`) takes `label`, `rows`, a stable string `key(row)`, `columns` with `label`, `value(row)` and optional `numeric`, and a `detail(row)` snippet. Bind `expanded` to a row key or `null`. Use a plain Markdown table when every cell already fits.

### Inspect a trace

In the [print trace](../assets/cookbook/traces.html), caching the photograph cuts the wait from 480 to 240 ms. Caching the typeface alone saves nothing. The [source](../assets/cookbook/traces.svx) calculates the wait and draws the bars from the same durations.

- Use `Combobox` from `$ui/combobox` to search a list. Give it a `label`, `options` with a unique string `value` and display `label`, and `bind:value` for the selected string or `null`.
- Give `Tree` from `$ui/tree` a `label` and nested `items` with `value`, `label` and optional `children`. For `TraceWaterfall` from `$ui/trace-waterfall`, include `start` and `duration` in milliseconds for each item. Share `bind:value` and `bind:expanded` to keep the selected item and open branches in sync. Keep values unique across the tree. Use the [flat waterfall](explanations.md#account-for-elapsed-time) for prerequisites.
- For a comparison, give `TraceWaterfall` a fixed `range={[start, end]}` in milliseconds that covers every run. The ruler and bars share those bounds. Pass the ID of the span holding up the next operation as `critical` and explain its hatching. In the [printer](../assets/cookbook/traces.svx), caching the photo moves the hatch to Typeface. The print bar moves earlier and stays 60 ms wide.
- For notes, import `TokenInput` and `type TokenInputValue` from `$ui/token-input`. Pass a `label` and `options` as above. Initialize the bound value to `[]`. Typing `@` opens suggestions. The value contains strings and references, so two files with the same name can keep distinct IDs.
- To test an order, give `Reorder` from `$ui/reorder` a `label` and bind `value` to an array of unique strings. Use its optional `item(key, index)` snippet to add details. Space picks up or drops an item. Arrows move it and Escape cancels the move. Keep the list short enough to see the destination.

### Optional notes

Keep the experiment and its conclusion visible. For a question the reader can skip, import `* as Accordion` from [`$ui/accordion`](../app/src/lib/components/ui/accordion/index.ts). A single note sits in the flow of the text with the chevron beside its label. Leave off the outer borders. In a group, the shared component already separates neighboring items.

```svelte
<Accordion.Root type="single">
  <Accordion.Item value="cursor">
    <Accordion.Trigger class="max-w-full flex-none gap-1.5 py-2">How the phone finds a gap</Accordion.Trigger>
    <Accordion.Content class="pt-1">The phone remembers the last message number with no gaps before it.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

The [Send article](../assets/showcase/send.svx) puts one note beside the duplicate message and one beside the missing message. Each opens independently. On a phone, check that the trigger stays in place as the answer opens and that long code lines fit the note or wrap cleanly.

### Floating controls

Use a `Popover` for details beside a control, a `Dialog` for a task with its own title and close action, and a `Tooltip` for a short hint. Keep instructions that touch users need visible. The [print settings example](../app/tests/controls.svx) shows how to compose each one. Its [checks](../app/tests/controls.mjs) verify that closing a panel gives focus back to its trigger.

## Adapt the drawing

The drawing can have its own type, color, scale and geometry. The poster uses its own ink palette. The queue uses the page's semantic colors so the limit remains clear in both themes. Use the local controls for familiar gestures and keep subject-specific details in the document's component.

Check the most awkward state. Try the longest label, the largest permitted number and a rapid change halfway through playback. If the reader can select a point or row, verify that the associated explanation follows it.

## Update an older page

Keep the `$ui/*` imports. If the page styled internal elements or supplied custom snippets, check the wrapper's props and rebuild the page. UI SDK supplies the state passed to those snippets.

- `Segmented` presents a radio group. In tests, find each choice by its `radio` role and name. In a toolbar, arrows move focus and Space selects the focused choice. Outside a toolbar, arrows also select it.
- For local CSS, `Segmented` uses `data-slot="segmented-control-item"`. `Tabs` uses `tabs-tab` and `tabs-panel`. Prefer a class on the public component when possible.
- Give a slider an accessible name and a `format` function for units. Use `thumbLabels` for a range. The thumbs stay in order as readers drag them.
- For an accordion, Tab reaches the next trigger. Enter or Space opens and closes the answer.
