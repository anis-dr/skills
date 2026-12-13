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
- [Toolbar](../app/src/lib/components/ui/toolbar/toolbar.svelte) (`$ui/toolbar`) places its children together and an optional `end` snippet at the far edge. It wraps on small screens. Group related actions. Keep the most important action in view.
- [Compare](../app/src/lib/components/ui/compare/compare.svelte) (`$ui/compare`) takes two `labels` and the snippets `first` and `second`. Panes share a heading row and stack below 540 px of available space. Give both the same units and range.

### Change one thing

- [Segmented](../app/src/lib/components/ui/segmented/segmented.svelte) (`$ui/segmented`) takes `label`, `options` with string `value` and `label`, and `bind:value`. Use short, mutually exclusive choices. For long lists use `$ui/select`. For different content panels use `$ui/tabs`.
- [NumberField](../app/src/lib/components/ui/number-field/number-field.svelte) (`$ui/number-field`) takes `bind:value`, `label`, `min`, `max`, optional positive `step` and `unit`. Match the bounds to the step. Type a number and press Enter, use the buttons or drag the label. For a rough position on a continuum use `$ui/slider`.
- [Stepper](../app/src/lib/components/ui/stepper/stepper.svelte) (`$ui/stepper`) takes short `steps` and a zero-based `bind:value`. A step should reveal a change the reader can explain. For events at specific times use a timeline.
- [Playback](../app/src/lib/components/ui/playback/playback.svelte) (`$ui/playback`) takes a positive `duration`, `bind:value` in seconds and optional `bind:playing`, `speed`, scrub `step`, `label` and `format(seconds)`. Initialize the value to the duration to open on the result. For a new run, stop playback and update the time together. Use one clock across views. The clock pauses when the document is hidden.

### Read the result

- [BarChart](../app/src/lib/components/ui/bar-chart/bar-chart.svelte) (`$ui/bar-chart`) takes `label`, ordered `points` with a short `label`, nonnegative `value` and optional `annotation`, plus `unit`, `limit`, `max` and zero-based `bind:active`. Hover, tap or drag across the plot to inspect a sample. The excess above the limit has its own color. The scale includes the largest value. For comparisons supply a common maximum covering both sets. Keep the selected index in bounds when replacing points.
- [Counter](../app/src/lib/components/ui/counter/counter.svelte) (`$ui/counter`) takes a number in `value`. Reserve integer places with `digits`, choose decimal places with `precision` and optionally append a `unit`. Use ordinary tabular text for a continuously changing clock.
- [Timeline](../app/src/lib/components/ui/timeline/timeline.svelte) (`$ui/timeline`) takes `events` with `time`, `label` and optional `detail`. Bind the zero-based selection with `bind:value`. [Inspector](../app/src/lib/components/ui/inspector/inspector.svelte) (`$ui/inspector`) pairs a `title` and optional string `value` with a custom body. Show what happened between timestamps, how much of a total it explains or what evidence backs the claim.
- [ExpandableTable](../app/src/lib/components/ui/expandable-table/expandable-table.svelte) (`$ui/expandable-table`) takes `label`, `rows`, a stable string `key(row)`, `columns` with `label`, `value(row)` and optional `numeric`, and a `detail(row)` snippet. Bind `expanded` to a row key or `null`. Use a plain Markdown table when every cell already fits.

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

## Adapt the drawing

The drawing can have its own type, color, scale and geometry. The poster uses its own ink palette. The queue uses the page's semantic colors so the limit remains clear in both themes. Use the local controls for familiar gestures and keep subject-specific details in the document's component.

Check the most awkward state. Try the longest label, the largest permitted number and a rapid change halfway through playback. If the reader can select a point or row, verify that the associated explanation follows it.
