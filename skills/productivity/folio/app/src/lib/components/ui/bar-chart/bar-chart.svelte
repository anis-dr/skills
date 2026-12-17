<script lang="ts">
  import "../plot.css";
  type Sample = { label: string; value: number; annotation?: string };

  let { points, label, unit = "", limit, max = 0, blocks = false, active = $bindable(0), onchange }: {
    points: readonly Sample[];
    label: string;
    unit?: string;
    limit?: number;
    max?: number;
    blocks?: boolean;
    active?: number;
    onchange?: (index: number) => void;
  } = $props();

  const ceiling = $derived(Math.max(1, max, limit ?? 0, ...points.map(p => p.value)));
  const selected = $derived(points[active]);
  const percent = (n: number) => Math.max(0, n) / ceiling * 100 + "%";

  function select(index: number) {
    if (index === active) return;
    active = index;
    onchange?.(active);
  }
  function move(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (!event.isPrimary || !points.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientX - rect.left) / rect.width * points.length);
    select(Math.min(points.length - 1, Math.max(0, index)));
  }
</script>

<div data-slot="bar-chart" class="folio-plot">
  <div class="readout">
    {#if selected}
      <span class="sample">{selected.label} <strong>{selected.value}</strong> {unit}</span>
      {#if selected.annotation}<span class="note" class:over={limit !== undefined && selected.value > limit}>{selected.annotation}</span>{/if}
    {:else}
      <span>No samples</span>
    {/if}
  </div>
  {#if points.length}
    <div class="scale">
      <div class="axis">
        <span>{ceiling}</span>
        {#if limit !== undefined && limit / ceiling > .1 && limit / ceiling < .9}
          <span class="tick" style:bottom={percent(limit)}>{limit}</span>
        {/if}
        <span>0</span>
      </div>
      <div class="field" class:blocks={blocks && points.every(p => Number.isInteger(p.value)) && Number.isInteger(limit ?? 0)}
        style:--ceiling={ceiling} role="group" aria-label={label}
        onpointermove={move} onpointerdown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}>
        {#each points as point, i}
          <button type="button" aria-pressed={active === i}
            aria-label={[point.label, point.value + " " + unit, point.annotation].filter(Boolean).join(", ")}
            onclick={e => { if (e.detail === 0) select(i); }}>
            {#if limit !== undefined && point.value > limit}
              <span class="extra" style:height={percent(point.value - limit)}></span>
            {/if}
            <span class="bar" style:height={percent(Math.min(point.value, limit ?? Infinity))}></span>
          </button>
        {/each}
        {#if limit !== undefined}<div class="rule" style:bottom={percent(limit)}></div>{/if}
        <div class="ticks">
          <span>{points[0].label}</span>
          {#if limit !== undefined}<span class="key">Limit {limit}</span>{/if}
          {#if points.length > 1}<span>{points[points.length - 1].label}</span>{/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .readout, .ticks, .sample { display: flex; align-items: baseline; justify-content: space-between; gap: 4px 8px; }
  .readout { flex-wrap: wrap; margin-bottom: 22px; color: var(--ink-2); }
  .sample { font: var(--plot-axis); }
  strong { color: var(--ink); font: var(--plot-value); margin-left: 4px; }
  .note { color: var(--ink-2); }
  .over { color: var(--red); }
  .scale { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 10px; padding-bottom: 30px; }
  .axis, .ticks { color: var(--muted); font: var(--plot-axis); }
  .axis { position: relative; display: flex; flex-direction: column; justify-content: space-between; text-align: right; min-width: 2ch; }
  .axis :first-child { transform: translateY(-50%); }
  .tick { position: absolute; right: 0; color: var(--red); }
  .tick, .axis :last-child { transform: translateY(50%); }
  .field {
    display: flex; position: relative; height: var(--chart-height, 160px); touch-action: pan-y; user-select: none;
    background: var(--plot-grid), var(--plot-dots); border-bottom: 1px solid var(--line);
  }
  button {
    display: flex; align-items: center; justify-content: end; flex-direction: column; cursor: crosshair;
    flex: 1; min-width: 0; border-radius: 4px 4px 0 0;
  }
  button span {
    width: min(80%, 46px); color: var(--chart-color, var(--blue));
    background: color-mix(in srgb, currentColor 62%, var(--paper));
  }
  button span:first-child { border-radius: 2px 2px 0 0; }
  .blocks button span {
    --block: calc((var(--chart-height, 160px) - 1px) / var(--ceiling));
    --solid: calc(var(--block) - min(1px, var(--block) * .2));
    mask: repeating-linear-gradient(to top, black 0 var(--solid), transparent var(--solid) var(--block));
  }
  button[aria-pressed="true"] { background: var(--tint); box-shadow: 0 2px var(--ink); }
  button[aria-pressed="true"] .bar { background: currentColor; }
  button .extra { color: var(--red); background: var(--plot-hatch), var(--red-bg); }
  button[aria-pressed="true"] .extra { background: var(--plot-hatch), color-mix(in srgb, var(--red) 24%, var(--paper)); }
  .rule { position: absolute; width: 100%; border-top: 1px dashed var(--red); pointer-events: none; }
  .ticks { position: absolute; pointer-events: none; top: calc(100% + 8px); width: 100%; }
  .key { display: flex; align-items: center; gap: 6px; color: var(--red); }
  .key::before { content: ""; width: 16px; border-top: 1px dashed; }
  @media (prefers-reduced-motion: no-preference) {
    button span { transition: height var(--dur-medium) var(--ease-out); }
    .rule { transition: bottom var(--dur-medium) var(--ease-out); }
  }
</style>
