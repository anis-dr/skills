<script lang="ts">
  import "../plot.css";
  import { Waterfall, WaterfallRow, WaterfallRowHeader, WaterfallBar, WaterfallIndicator,
    WaterfallCell, visibleWaterfallRows, type WaterfallData } from "@ui-sdk/svelte/waterfall";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";

  let { label, items, range, critical, value = $bindable(null), expanded = $bindable([]) }: {
    label: string;
    items: WaterfallData;
    range?: [number, number];
    critical?: string;
    value?: string | null;
    expanded?: string[];
  } = $props();

  const rows = $derived(visibleWaterfallRows(items, expanded));
</script>

{#if items.length}
  <div class="trace folio-plot">
    {#if range}
      <div class="ruler" aria-hidden="true">
        <span>Time</span>
        <div class="ticks"><span>{range[0]}</span><span>{(range[0] + range[1]) / 2}</span><span>{range[1]}</span></div>
        <span>ms</span>
      </div>
    {/if}
    <Waterfall aria-label={label} {items} {range} bind:value bind:expanded class="grid gap-0.5 text-sm tabular-nums">
      {#each rows as { item } (item.value)}
        <WaterfallRow value={item.value} class="span-row control-focus min-h-10 cursor-pointer rounded-compact transition-colors hover:bg-accent data-selected:bg-segment-track">
          <WaterfallRowHeader class="control-focus flex min-w-0 items-center gap-1 ps-[min(40%,calc((var(--waterfall-level)-1)*0.875rem))]">
            {#if item.children?.length}
              <WaterfallIndicator class="shrink-0 text-muted-foreground data-expanded:rotate-90 motion-safe:transition-transform">
                <ChevronRight size={14} aria-hidden="true"/>
              </WaterfallIndicator>
            {/if}
            <span class="wrap-anywhere">{item.label}</span>
          </WaterfallRowHeader>
          <WaterfallBar class={`span-bar control-focus ${item.value === critical ? "critical" : ""}`}/>
          <WaterfallCell class="span-time control-focus text-end">{item.duration} ms</WaterfallCell>
        </WaterfallRow>
      {/each}
    </Waterfall>
  </div>
{:else}
  <span class="text-sm text-muted-foreground">No recorded spans</span>
{/if}

<style>
  .ruler, .trace :global(.span-row) {
    display: grid; grid-template-columns: minmax(6.5em, 2fr) minmax(0, 4fr) 5em;
    align-items: center; gap: 8px; padding-inline: 4px; font-size: var(--text-small);
  }
  .ruler { color: var(--muted); margin-bottom: 4px; }
  .ruler > span, .ticks, .trace :global(.span-time) { font: var(--plot-axis); }
  .ruler > span:last-child { text-align: end; }
  .ticks { display: flex; justify-content: space-between; position: relative; }
  .ticks span:nth-child(2) { position: absolute; left: 50%; transform: translateX(-50%); }
  .trace :global(.span-time) { color: var(--ink-2); white-space: nowrap; }
  .trace :global(.span-bar) {
    height: 40px; position: relative;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) left / 25% 100%;
    box-shadow: inset -1px 0 var(--line);
  }
  .trace :global(.span-bar)::before {
    content: ""; position: absolute; inset-block: 14px; inset-inline-start: var(--waterfall-start);
    width: var(--waterfall-size); border-radius: 2px; background: var(--blue);
  }
  .trace :global(.span-bar.critical)::before {
    color: var(--amber); border: 1px solid; background: var(--plot-hatch), var(--amber-bg);
  }
  @container (max-width: 360px) {
    .ruler, .trace :global(.span-row) { font-size: var(--text-label); gap: 4px; grid-template-columns: 6.3em 1fr 4.4em; }
  }
  @container (max-width: 270px) {
    .ticks span:nth-child(2) { visibility: hidden; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .trace :global(.span-bar)::before {
      transition: inset-inline-start var(--dur-medium) var(--ease-out), width var(--dur-medium) var(--ease-out);
    }
  }
</style>
