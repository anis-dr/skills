# Showing a product change

[Open the café example](../assets/cookbook/product.html) or read the [page source](../assets/cookbook/product.svx). A barista checks off two drinks. The pickup board should call out the order only once both are ready.

Pick the part that answers the reader’s question. A release note might need just a recording. A bug report might need only the line a reader can change.

## Record one action

[ProductRecording](../app/src/lib/components/ui/product-recording/product-recording.svelte) plays a silent clip inline. Capture a working example with sample data, crop to the interaction and hold the result long enough to read it. Use a clear frame as the poster. Import both files with `?inline` so they travel with the HTML.

```svelte
<script lang="ts">
  import { ProductRecording } from "$ui/product-recording";
  import clip from "./ProductCounter.mp4?inline";
  import poster from "./ProductCounter.webp?inline";
</script>

<ProductRecording src={clip} {poster} width={792} height={354}
  description="The board goes offline. When it reconnects, order 42 is ready." />
```

Use the clip’s pixel dimensions. The seven-second example uses [40 KB of H.264 video](../assets/cookbook/ProductCounter.mp4) and a [10 KB still](../assets/cookbook/ProductCounter.webp). Embedded media adds to both the prerendered page and its script. Check the final file size. If a still conveys the same information, use it alone.

Playback starts on request. Readers can pause, seek and replay. The video pauses when the tab is hidden or the clip leaves the viewport. The description stays visible if the player fails. With JavaScript disabled, the browser supplies its own controls.

## Show both sides

[SyncedViews](../app/src/lib/components/ui/synced-views/synced-views.svelte) puts two perspectives on the same local data side by side. In the [counter example](../assets/cookbook/ProductCounter.svelte), the barista finishes the order while the board is offline.

```svelte
<script lang="ts">
  import { SyncedViews } from "$ui/synced-views";
  let ready = $state(false);
  let linked = $state(true);
</script>

<SyncedViews labels={["Barista", "Pickup board"]} value={{ ready }} bind:linked compact>
  {#snippet first()}
    <button onclick={() => ready = !ready}>{ready ? "Reopen" : "Finish"}</button>
  {/snippet}
  {#snippet second(ticket, online)}
    {ticket.ready ? "Ready" : "In progress"}{online ? "" : " (last seen)"}
  {/snippet}
</SyncedViews>
```

Both snippets receive the value and an online flag. Passing `linked` or `onlinkchange(next)` adds the switch. During a disconnect the second snippet receives a snapshot. Read its argument for anything that should freeze and pass plain data that can be copied. Reconnecting shows the latest value. This simulates a connection within one page.

Without a switch the snippets can read the same parent state directly. Use `compact` only when both sides fit at phone width. Otherwise they stack on narrow screens.

## Change a line

[EditableCode](../app/src/lib/components/ui/editable-code/editable-code.svelte) turns each `{{key}}` in a code string into a choice. Supply short, distinct strings, booleans or finite numbers. Strings appear literally, so include any quotes the displayed code needs.

```svelte
<script lang="ts">
  import { EditableCode } from "$ui/editable-code";
  const cups = [true, false];
  let values = $state({ rule: "every" });
  const ready = $derived(values.rule === "every" ? cups.every(Boolean) : cups.some(Boolean));
</script>

<EditableCode code={"cups.{{rule}}(Boolean)"} bind:values
  fields={[{ key: "rule", label: "Ready when", options: ["every", "some"] }]}>
  {ready ? "Ready" : "In progress"}
</EditableCode>
```

The reader selects an index. The component looks up the original typed value, updates `bind:values` and calls `onchange(values)` if supplied. An optional child snippet receives all current choices, including the first option for any unset field. Pass `filename` for a file label. Keep the calculation in trusted local functions. Never evaluate the displayed string or reader input as code.

## Build the fix in steps

[ImplementationWalkthrough](../app/src/lib/components/ui/implementation-walkthrough/implementation-walkthrough.svelte) shows successive versions of a small function. For a single listing where only the highlighted line changes, use [CodeWalkthrough](../app/src/lib/components/ui/code-walkthrough/code-walkthrough.svelte).

```svelte
<script lang="ts">
  import { ImplementationWalkthrough } from "$ui/implementation-walkthrough";
  import { revisions } from "./ProductRules";
</script>

<ImplementationWalkthrough filename="ticket.js" {revisions}>
  {#snippet result(i)}
    Empty ticket → {revisions[i].ready([]) ? "Ready" : "Wait"}
  {/snippet}
</ImplementationWalkthrough>
```

Each [revision](../assets/cookbook/ProductRules.ts) supplies a short `title`, complete `code`, an explanation in `text` and optional one-based `lines` to highlight. The optional `result` snippet receives a zero-based index. Bind `step` to coordinate another figure. All revisions are rendered to keep the panel steady and to expose every step in print or without JavaScript. Keep the snippet free of side effects.

The [café tests](../assets/cookbook/ProductCheck.svelte) run the same empty, half-finished and complete tickets against each version. A fix for one ticket can break another.
