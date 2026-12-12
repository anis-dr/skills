<script lang="ts">
  let { events, value = $bindable(0), label = "Events", onchange }: {
    events: readonly { time: string; label: string; detail?: string }[];
    value?: number; label?: string; onchange?: (index: number) => void;
  } = $props();
</script>

<div data-slot="timeline" role="group" aria-label={label}>
  {#each events as event, index}
    <button type="button" aria-pressed={value === index} onclick={() => { value = index; onchange?.(index); }}>
      <span class="time">{event.time}</span>
      <span class="rail"></span>
      <span class="name">{event.label}{#if event.detail}<small>{event.detail}</small>{/if}</span>
    </button>
  {/each}
</div>

<style>
  [data-slot="timeline"] { display: grid; grid-template-columns: max-content 14px minmax(0, 1fr); column-gap: 12px; }
  button {
    display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; padding-inline: 8px;
    align-items: start; text-align: left; border-radius: 8px; cursor: pointer; font-size: var(--text-small);
  }
  .time { color: var(--muted); font-size: var(--text-caption); line-height: 20px; font-variant-numeric: tabular-nums; text-align: end; }
  .name, .time { padding-block: 9px; }
  .name { line-height: 20px; font-weight: 500; overflow-wrap: anywhere; }
  small { display: block; color: var(--muted); font-size: var(--text-label); font-weight: 400; }
  .rail { align-self: stretch; display: grid; justify-items: center; position: relative; }
  .rail::before { content: ""; position: absolute; width: 1px; background: var(--line); height: 100%; }
  button:first-child .rail::before { top: 19px; height: calc(100% - 19px); }
  button:last-child .rail::before { height: 19px; top: 0; }
  button:only-child .rail::before { display: none; }
  .rail::after {
    content: ""; margin-top: 15px; width: 8px; height: 8px; border-radius: 50%; z-index: 1;
    background: var(--muted); box-shadow: 0 0 0 3px var(--paper);
  }
  button:hover { background: var(--tint); }
  button[aria-pressed="true"] { background: var(--blue-bg); }
  button[aria-pressed="true"] :is(.time, .name) { color: var(--blue); }
  button[aria-pressed="true"] .rail::after { background: var(--blue); }
  @media (prefers-reduced-motion: no-preference) { button { transition: background-color var(--dur-short); } }
</style>
