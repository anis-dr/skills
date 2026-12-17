# System simulations

In [Who gets the last seat?](../assets/cookbook/systems.html), Nia and Sol both see 12A as available. One tap submits both bookings. Each passenger sees the result on their own screen. Run the same race again below with a seat check and compare the tickets. The first result stays in place.

Use a simulation when the reader can change a decision, timing or failure and see the consequences. For a fixed call path, a code walkthrough or a statechart, see [Technical explanations](explanations.md).

## Own the rules in the document

[The booking model](../assets/cookbook/SystemsBooking.ts) turns an ordered list of actions into snapshots. Both phones see a free seat before either booking reaches the server. Nia’s request arrives first in both runs. The second run checks availability and updates the seat in one indivisible operation.

[The article](../assets/cookbook/systems.svx) renders [the race](../assets/cookbook/SystemsRace.svelte) twice, once per write rule. Each race owns its playback state and renders one [passenger screen](../assets/cookbook/SystemsTicket.svelte) per buyer. Bind each screen to what that passenger knows. Update the passenger list when the request arrives and the phone when the reply gets back. In between, the server has a name on file while the phone still says “Booking…”. If Sol replaces Nia on the passenger list, Nia’s phone still shows her ticket. Reading both screens from the server’s current owner would hide the bug.

Keep the main action near both screens, including at phone width. Use the same labels and layout in both runs. Give each follow-up question its own visible section so the reader can compare its outcome with the earlier one.

Keep the model local and deterministic. A data change should follow from the model even if the reader rewinds, changes an input and replays the same step. Label invented timings or assumptions. These components render data supplied by the author. They do not run the displayed code or contact a service.

## Let the reader choose the order

The [request order experiment](../assets/cookbook/SystemsOrder.svelte) uses one [segmented control](../app/src/lib/components/ui/segmented/segmented.svelte) to change which request arrives first. Nia stays on the left and Sol stays on the right. The two ticket statuses swap in place. The reader can see who gets the seat without decoding a diagram.

Use the following controls when the reader needs to choose individual operations, follow a connection or rewind a record. Pick the one that answers the question.

- [ConcurrentExecution](../app/src/lib/components/ui/concurrent-execution/concurrent-execution.svelte) from `$ui/concurrent-execution` takes `lanes` with a unique string `id`, `label`, `status`, `action` and optional `disabled`. Each press calls `onadvance(id)`. Move only that actor forward. Disable an action when the model rules it out.
- [SystemSimulation](../app/src/lib/components/ui/system-simulation/system-simulation.svelte) from `$ui/system-simulation` takes a [D2 import](diagrams.md#interactive-diagrams) as `diagram`. For each changing label, reserve a second line in D2 and supply `{ id, value }` in `nodes`. Put directed transfers in `edges` as `{ from, to }` using the same IDs. Set `active` to a zero-based edge index to highlight the transfer and destination. Omit it when idle. `controls()` goes below the drawing. The document owns the records, timing and rewind logic.
- [VersionHistory](../app/src/lib/components/ui/version-history/version-history.svelte) from `$ui/version-history` takes `versions` with a short `label` and optional `detail`. Bind the zero-based `step` or use the optional `snapshot(index)` snippet. Selecting a past snapshot leaves the history intact. The parent decides what to replay or replace on the next action.

For a small history, the same index can select both the record and the explanation.

```svelte
<script lang="ts">
  import { VersionHistory } from "$ui/version-history";
  import { LiveDataInspector } from "$ui/live-data-inspector";

  const versions = [
    { label: "Draft", rows: [{ id: "title", label: "Title", value: "Week 1" }] },
    { label: "Edited", rows: [{ id: "title", label: "Title", value: "First week" }] }
  ];
  let step = $state(1);
</script>

<VersionHistory {versions} bind:step>
  {#snippet snapshot(i)}
    <LiveDataInspector rows={versions[i].rows} previous={versions[i - 1]?.rows}/>
  {/snippet}
</VersionHistory>
```

## Put a failure at a specific boundary

In the [lost confirmation example](../assets/cookbook/SystemsDisconnect.svelte), switch between a lost request and a lost reply. The phone says “No reply” in both cases. The server row changes from “12A available” to “12A booked for Nia.” Those two rows answer the question. Save a line-by-line trace for a reader investigating where the write happens.

- [FailureInjection](../app/src/lib/components/ui/failure-injection/failure-injection.svelte) takes short `options` with string `value`, `label` and optional `disabled`. Use `bind:value` for the selected case. The optional `onchange(value)` runs after selection. Include a working case. Make the failure change the execution path and the records it leaves behind.
- [ExecutionTrace](../app/src/lib/components/ui/execution-trace/execution-trace.svelte) takes a `code` string and an ordered `steps` array. Each step has `line` (one-based, or zero for no highlight), `text`, optional short `result` and optional `failed: true`. Skip lines that never run. Repeat lines for loops. Bind the zero-based `step` or render the selected state with `snapshot(index)`. Set `controls={false}` when another component already drives the cursor.
- [LiveDataInspector](../app/src/lib/components/ui/live-data-inspector/live-data-inspector.svelte) compares `rows` with optional `previous` rows by stable string `id`. Each row also has a `label` and scalar `value` (string, number, boolean or null). The prior snapshot makes additions, edits and removals visible in either replay direction. Omit it to display plain values. Use `reserve` for the largest expected row count including deletions, and `empty` for the empty-state text.

```svelte
<script lang="ts">
  import { FailureInjection } from "$ui/failure-injection";
  import { ExecutionTrace } from "$ui/execution-trace";

  let link = $state("lost");
  let step = $state(1);
  const steps = $derived([
    { line: 1, text: "The archive stores the file." },
    link === "lost"
      ? { line: 2, text: "The reply never arrives.", failed: true }
      : { line: 2, text: "The client receives the file ID." }
  ]);
</script>

<FailureInjection label="Reply" options={[
  { value: "ok", label: "Delivered" }, { value: "lost", label: "Dropped" }
]} bind:value={link} onchange={() => step = steps.length - 1}/>
<ExecutionTrace code={"store(file)\nreceiveId()"} {steps} bind:step/>
```

Before shipping, try the shortest and longest paths on a phone. Confirm the next tap stays in place. Run both bookings and start one over. The other result should stay put.
