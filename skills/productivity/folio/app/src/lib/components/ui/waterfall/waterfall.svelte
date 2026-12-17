<script lang="ts">
  import "../plot.css";
  import { Frame } from "../frame";

  type Span = { id: string; label: string; start: number; duration: number; dependsOn?: string[]; detail?: string };
  let { spans, label = "Execution time", unit = "ms", active = $bindable(), max = 0 }: {
    spans: readonly Span[]; label?: string; unit?: string; active?: string; max?: number;
  } = $props();

  const finish = (s: Span) => Number((s.start + s.duration).toFixed(6));
  const elapsed = $derived(Math.max(0, ...spans.map(finish)));
  const extent = $derived(Math.max(max, elapsed) || 1);
  const selected = $derived(spans.find(s => s.id === active) ?? spans[0]);
  const pos = (time: number) => time / extent * 100 + "%";
  const tick = (index: number) => Number((extent * index / 4).toFixed(3));
  function dependencies(s: Span) {
    return spans.filter(item => s.dependsOn?.includes(item.id)).map(item => item.label).join(", ");
  }
</script>

<div data-slot="waterfall" class="folio-plot">
  <Frame label={label}>
    <div class="meta total">{label}<strong>{elapsed} {unit}</strong></div>
    {#if selected}
      <div class="rows" role="group" aria-label={label}>
        {#each spans as s (s.id)}
          <button type="button" aria-pressed={selected.id === s.id} class:input={selected.dependsOn?.includes(s.id)}
            onclick={() => active = s.id}>
            <span class="label">{s.label}</span>
            <span class="track">
              {#if selected.dependsOn?.includes(s.id) && finish(s) < selected.start}
                <span class="gap" style:left={pos(finish(s))} style:width={pos(selected.start - finish(s))}></span>
              {/if}
              <span class="origin" style:left={pos(selected.start)}></span>
              <span class="bar" style:left={pos(s.start)} style:width={pos(s.duration)}></span>
            </span>
            <span class="duration">{s.duration} {unit}</span>
          </button>
        {/each}
        <div class="ticks">
          {#each [0, 1, 2, 3, 4] as i}
            <span style:left={i * 25 + "%"}>{tick(i)}</span>
          {/each}
        </div>
      </div>
    {/if}
    {#snippet footer()}
      {#if selected}
        <div class="inspections">
          {#each spans as s (s.id)}
            <div class="inspection" class:shown={s.id === selected.id}>
              <div class="meta"><strong>{s.label}</strong><span>{s.start} to {finish(s)} {unit}</span></div>
              {#if s.detail}<div>{s.detail}</div>{/if}
              {#if s.dependsOn?.length}<div class="dependency">Waits for {dependencies(s)}</div>{/if}
            </div>
          {/each}
        </div>
      {:else}
        No recorded spans
      {/if}
    {/snippet}
  </Frame>
</div>

<style>
  .meta { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 3px 12px; font-size: var(--text-label); color: var(--ink-2); }
  strong { font-weight: 600; color: var(--ink); }
  .total { align-items: baseline; }
  .total strong { font: var(--plot-value); }
  .rows { display: grid; margin-top: 14px; grid-template-columns: fit-content(30%) minmax(0, 1fr) max-content; column-gap: 16px; }
  button {
    display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center;
    margin-inline: -8px; padding-inline: 8px; border-radius: 7px; -webkit-tap-highlight-color: transparent;
    text-align: left; font-size: var(--text-label); color: var(--ink-2); min-height: 38px; cursor: pointer;
  }
  @media (hover: hover) and (pointer: fine) {
    button:hover { background: var(--code-bg); }
  }
  .label { overflow-wrap: anywhere; line-height: 1.25; }
  .duration { text-align: right; white-space: nowrap; color: var(--muted); font: var(--plot-axis); }
  .track {
    position: relative; align-self: stretch; display: flex; align-items: center; border-right: 1px solid var(--line);
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / 25% 100%;
  }
  .bar {
    position: absolute; background: var(--input);
    min-width: 2px; height: 13px; border-radius: 3px;
  }
  .origin { position: absolute; top: 0; bottom: 0; border-left: 1px dashed var(--blue); }
  .gap { position: absolute; border-top: 1px solid var(--blue); }
  .input .bar {
    color: var(--blue); background: var(--plot-hatch), var(--blue-bg);
    box-shadow: inset 0 0 0 1px currentColor;
  }
  button[aria-pressed="true"] .bar { background: var(--blue); box-shadow: 0 0 0 3px var(--blue-bg); }
  button[aria-pressed="true"] :is(.duration, .label) { color: var(--blue); }
  .ticks { grid-column: 2; height: 18px; position: relative; margin-top: 6px; font: var(--plot-axis); color: var(--muted); }
  .ticks span { position: absolute; translate: -50% 0; }
  .ticks span:first-child { translate: 0; }
  .ticks span:last-child { translate: -100% 0; }
  .inspections { display: grid; }
  .inspection { display: grid; gap: 4px; align-content: start; grid-area: 1 / 1; visibility: hidden; font-size: var(--text-label); color: var(--ink-2); }
  .shown { visibility: visible; }
  .dependency { color: var(--muted); }
  @container (max-width: 485px) {
    .rows { column-gap: 12px; }
    button { font-size: var(--text-caption); }
    .ticks span:nth-child(even) { display: none; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .bar { transition: background-color var(--dur-short), box-shadow var(--dur-short), left var(--dur-medium) var(--ease-out), width var(--dur-medium) var(--ease-out); }
  }
  @media (scripting: none), print {
    .inspections { gap: 12px; }
    .inspection { grid-area: auto; visibility: visible; }
  }
</style>
