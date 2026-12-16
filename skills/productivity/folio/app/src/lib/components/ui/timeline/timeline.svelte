<script lang="ts">
  import { Timeline, TimelineItem, TimelineTitle, TimelineDescription } from "@ui-sdk/svelte/timeline";

  let { events, value = $bindable(0), label = "Events", onchange }: {
    events: readonly { time: string; label: string; detail?: string }[];
    value?: number; label?: string; onchange?: (index: number) => void;
  } = $props();

  function pick(index: number) {
    value = index;
    onchange?.(index);
  }
</script>

<Timeline aria-label={label} class="folio-events">
  {#each events as event, index}
    <TimelineItem status={value === index ? "current" : undefined} class="folio-event"
      onfocus={() => { if (index !== value) pick(index); }}>
      <button type="button" aria-pressed={value === index} onclick={() => pick(index)}>
        <span class="time">{event.time}</span>
        <span class="rail"></span>
        <span class="name">
          <TimelineTitle>{event.label}</TimelineTitle>
          {#if event.detail}<TimelineDescription class="block text-xs font-normal text-muted-foreground">{event.detail}</TimelineDescription>{/if}
        </span>
      </button>
    </TimelineItem>
  {/each}
</Timeline>

<style>
  :global(.folio-events) { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: max-content 14px minmax(0, 1fr); column-gap: 12px; }
  :global(.folio-events .folio-event) { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; margin: 0; padding: 0; }
  button {
    display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; padding-inline: 8px;
    align-items: start; text-align: left; border-radius: 8px; cursor: pointer; font-size: var(--text-small);
  }
  .time { color: var(--muted); font-size: var(--text-caption); line-height: 20px; font-variant-numeric: tabular-nums; text-align: end; }
  .name, .time { padding-block: 9px; }
  .name { line-height: 20px; font-weight: 500; overflow-wrap: anywhere; }
  .rail { align-self: stretch; display: grid; justify-items: center; position: relative; }
  .rail::before { content: ""; position: absolute; width: 1px; background: var(--line); height: 100%; }
  :global(.folio-event:first-child) button .rail::before { top: 19px; height: calc(100% - 19px); }
  :global(.folio-event:last-child) button .rail::before { height: 19px; top: 0; }
  :global(.folio-event:only-child) button .rail::before { display: none; }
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
