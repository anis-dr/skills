<script lang="ts">
  import "../plot.css";
  let { values, label, unit = "", bins = 20, percentile = $bindable(95), percentiles = [50, 90, 95, 99] }: {
    values: readonly number[]; label: string; unit?: string; bins?: number;
    percentile?: number; percentiles?: readonly number[];
  } = $props();

  const sorted = $derived([...values].sort((a, b) => a - b));
  const n = $derived(sorted.length);
  const rank = (p: number) => sorted[Math.max(0, Math.ceil(n * p / 100) - 1)];
  const low = $derived(sorted[0] ?? 0);
  const high = $derived(sorted[n - 1] ?? 0);
  const width = $derived(high - low || 1);
  const position = (v: number) => high === low ? .5 : (v - low) / width;
  const q1 = $derived(rank(25));
  const q3 = $derived(rank(75));
  const margin = $derived(1.5 * (q3 - q1));
  const outside = (v: number) => v < q1 - margin || v > q3 + margin;
  const outliers = $derived(sorted.filter(outside));
  const buckets = $derived.by(() => {
    const groups = Array.from({ length: Math.max(1, Math.trunc(bins)) }, (): number[] => []);
    for (const v of sorted) groups[Math.min(groups.length - 1, Math.floor(position(v) * groups.length))].push(v);
    return groups;
  });
  const peak = $derived(Math.max(1, ...buckets.map(g => g.length)));
  const quantile = $derived(rank(percentile));
  let focus = $state<number | null>(null);
  const peek = $derived(focus === null ? undefined : buckets[focus]);
  const span = (items: number[]) => items[0] === items.at(-1) ? String(items[0]) : items[0] + " to " + items.at(-1);
</script>

<div data-slot="distribution" class="folio-plot">
  {#if n}
    <div class="header">
      <strong>{label}</strong>
      <div class="percentiles" role="group" aria-label="Percentile">
        {#each percentiles as p}
          <button type="button" aria-pressed={percentile === p} onclick={() => { percentile = p; focus = null; }}>p{p}</button>
        {/each}
      </div>
    </div>
    <div class="summary">
      {#if peek?.length}
        <b>{span(peek)} {unit}</b> · {peek.length} of {n} samples
      {:else}
        <b>{quantile} {unit}</b> · {sorted.filter(v => v <= quantile).length} of {n} at or below
      {/if}
    </div>
    <div class="chart">
      <div class="scale"><span>{peak}</span><span>0</span></div>
      <div class="histogram" role="group" aria-label={label}>
        {#each buckets as items, i}
          {@const unusual = items.filter(outside).length}
          <button type="button" aria-pressed={i === focus} disabled={!items.length}
            aria-label={items.length ? span(items) + " " + unit + ", " + items.length + " samples" : "Empty bin"}
            onclick={() => focus = focus === i ? null : i}>
            {#if items.length > unusual}<span class="normal" style:height={(items.length - unusual) / peak * 100 + "%"}></span>{/if}
            {#if unusual}<span class="tail" style:height={unusual / peak * 100 + "%"}></span>{/if}
          </button>
        {/each}
        <div class="pin" style:left={position(quantile) * 100 + "%"}>
          <span class:right={position(quantile) > .75}>p{percentile}</span>
        </div>
      </div>
      <div class="ticks"><span>{low}</span>{#if high !== low}<span>{high}</span>{/if}</div>
    </div>
    <div class="legend">
      <span>{n} samples in {buckets.length} bins</span>
      {#if outliers.length}
        <details>
          <summary>{outliers.length} {outliers.length === 1 ? "outlier" : "outliers"}</summary>
          <div>{outliers.join(", ")} {unit}</div>
        </details>
      {/if}
    </div>
  {:else}
    No samples
  {/if}
</div>

<style>
  .header, .legend, .ticks, .percentiles { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: space-between; }
  .header { gap: 8px; }
  strong { font-size: var(--text-small); }
  .percentiles { gap: 2px; padding: 2px; background: var(--segment-track); border-radius: 9px; }
  .percentiles button { padding: 5px 10px; border-radius: 7px; color: var(--ink-2); font-weight: 500; cursor: pointer; }
  .percentiles button[aria-pressed="true"] { color: var(--ink); background: var(--segment-thumb); box-shadow: var(--segment-shadow); }
  .summary { margin: 12px 0 36px; color: var(--ink-2); }
  b { color: var(--ink); font: var(--plot-value); }
  .chart { display: grid; grid-template-columns: max-content 1fr; gap: 6px 10px; }
  .scale, .ticks, .legend { color: var(--muted); font-size: var(--text-caption); }
  .scale, .ticks { font: var(--plot-axis); }
  .scale { display: flex; flex-direction: column; justify-content: space-between; text-align: right; margin: -.72em 0; }
  .ticks { grid-column: 2; }
  .histogram {
    position: relative; display: flex; height: var(--chart-height, 136px);
    background: var(--plot-grid), var(--plot-dots);
    border-bottom: 1px solid var(--line);
  }
  .histogram button { flex: 1; min-width: 0; display: flex; flex-direction: column-reverse; padding-inline: 1px; }
  .histogram button:enabled { cursor: pointer; }
  .histogram button:is(:hover, :focus-visible):enabled { background: var(--tint); }
  .normal { background: color-mix(in srgb, var(--blue) 58%, var(--paper)); border-top: 2px solid var(--blue); }
  .normal, .tail { border-radius: 2px 2px 0 0; }
  [aria-pressed="true"] .normal { background: var(--blue); }
  .tail { color: var(--amber); background: var(--plot-hatch), var(--amber-bg); box-shadow: inset 0 0 0 1px; }
  [aria-pressed="true"] .tail { background: var(--amber); }
  .pin { border-left: 1px dashed var(--ink); position: absolute; inset-block: -2px 0; pointer-events: none; }
  .pin span { position: absolute; bottom: calc(100% + 3px); font: var(--plot-axis); padding: 0 4px; background: var(--ink); color: var(--paper); border-radius: 3px; }
  .pin .right { right: 0; }
  @container (max-width: 380px) { .summary b { font-size: var(--text-small); } }
  .legend { margin-top: 10px; align-items: baseline; }
  details { text-align: right; overflow-wrap: anywhere; }
  summary { cursor: pointer; color: var(--amber); }
  @media (prefers-reduced-motion: no-preference) { .pin { transition: left var(--dur-medium) var(--ease-out); } }
  @media (scripting: none), print { .percentiles button[aria-pressed="false"] { display: none; } }
</style>
