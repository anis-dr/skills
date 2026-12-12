<script lang="ts">
  type Sample = { label: string; value: number; annotation?: string };

  let { points, label, unit = "", limit, max = 0, active = $bindable(0), onchange }: {
    points: readonly Sample[];
    label: string;
    unit?: string;
    limit?: number;
    max?: number;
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

<div data-slot="bar-chart">
  <div class="readout">
    {#if selected}
      <span>{selected.label} <strong>{selected.value} {unit}</strong></span>
      {#if selected.annotation}<span class="note">{selected.annotation}</span>{/if}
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
      <div class="field" role="group" aria-label={label}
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
  [data-slot="bar-chart"] { font: 400 var(--text-label)/1.4 var(--sans); font-variant-numeric: tabular-nums; color: var(--muted); }
  .readout, .ticks { display: flex; align-items: center; justify-content: space-between; gap: 4px 10px; }
  .readout { flex-wrap: wrap; margin-bottom: 22px; }
  strong { color: var(--ink); font-weight: 600; margin-inline-start: 6px; }
  .note { color: var(--ink-2); }
  .scale { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 10px; padding-bottom: 30px; }
  .axis, .ticks { font-size: var(--text-caption); }
  .axis { position: relative; display: flex; flex-direction: column; justify-content: space-between; text-align: right; min-width: 2ch; }
  .axis :first-child { transform: translateY(-50%); }
  .tick { position: absolute; right: 0; color: var(--red); }
  .tick, .axis :last-child { transform: translateY(50%); }
  .field {
    display: flex; position: relative; height: var(--chart-height, 160px); touch-action: pan-y; user-select: none;
    background: linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 100% 25%; border-bottom: 1px solid var(--line);
  }
  button {
    display: flex; align-items: center; justify-content: end; flex-direction: column; cursor: crosshair;
    flex: 1; min-width: 0; border-radius: 4px 4px 0 0;
  }
  button span { width: min(70%, 44px); background: var(--chart-color, var(--blue)); opacity: .64; }
  button span:first-child { border-radius: 3px 3px 0 0; }
  button .extra { background: var(--red); }
  button[aria-pressed="true"] { background: var(--tint); }
  button[aria-pressed="true"] span { opacity: 1; }
  .rule { position: absolute; width: 100%; border-top: 1px dashed var(--red); pointer-events: none; }
  .ticks { position: absolute; top: calc(100% + 8px); width: 100%; }
  .key { display: flex; align-items: center; gap: 6px; color: var(--red); }
  .key::before { content: ""; width: 16px; border-top: 1px dashed; }
  @media (prefers-reduced-motion: no-preference) {
    button span { transition: height var(--dur-medium) var(--ease-out), opacity var(--dur-micro); }
    .rule { transition: bottom var(--dur-medium) var(--ease-out); }
  }
</style>
