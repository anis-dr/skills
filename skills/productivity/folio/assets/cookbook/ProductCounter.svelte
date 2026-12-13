<script lang="ts">
  import { SyncedViews } from "$ui/synced-views";
  import { EditableCode } from "$ui/editable-code";
  import { Checkbox } from "$ui/checkbox";

  let cups = $state([
    { name: "Flat white", done: true },
    { name: "Mocha", done: false },
  ]);
  let linked = $state(true);
  let values = $state({ rule: "every" });
  const count = $derived(cups.filter(c => c.done).length);
  const ready = $derived(values.rule === "every" ? cups.every(c => c.done) : cups.some(c => c.done));
</script>

<div class="counter">
  <SyncedViews labels={["Barista", "Pickup board"]} value={{ ready }} bind:linked compact>
    {#snippet first()}
      {#each cups as cup}
        <label><Checkbox aria-label={cup.name} bind:checked={cup.done}/>{cup.name}<span>{cup.done ? "Done" : "Open"}</span></label>
      {/each}
    {/snippet}
    {#snippet second(ticket)}
      <div class="ticket" class:ready={ticket.ready}>
        <strong>42</strong>
        <div>{ticket.ready ? "Ready" : "In progress"}</div>
      </div>
    {/snippet}
  </SyncedViews>

  <EditableCode code={"const ready = cups.{{rule}}(isDone);"}
    fields={[{ key: "rule", label: "Ready when", options: ["every", "some"] }]} bind:values>
    <div class="readout">
      <span>{count} of 2 drinks finished</span>
      <span class:ready>ready = {ready}</span>
    </div>
  </EditableCode>
</div>

<style>
  .counter { display: grid; gap: 12px; }
  label { display: flex; align-items: center; gap: 10px; min-height: 42px; cursor: pointer; }
  label span { display: none; }
  @media (scripting: none), print {
    label { cursor: default; justify-content: space-between; }
    label :global([data-slot="checkbox"]) { display: none; }
    label span { display: inline; color: var(--muted); font-size: var(--text-caption); }
  }
  label + label { border-top: 1px solid var(--line); }
  .ticket {
    min-height: 84px; display: grid; place-content: center; gap: 2px;
    border-radius: 8px; background: var(--grey-bg); text-align: center; font-weight: 500;
  }
  .ticket strong { font: 550 2rem/1.1 var(--sans); letter-spacing: -.035em; }
  .ready { color: var(--success); }
  .ticket.ready { background: var(--success-bg); }
  .readout { display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; }
  .readout span:last-child { font: var(--text-label)/1.5 var(--mono); }
  @media (prefers-reduced-motion: no-preference) {
    .ticket { transition: background-color var(--dur-short), color var(--dur-short); }
  }
</style>
