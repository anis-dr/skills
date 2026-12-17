<script lang="ts">
  import "../plot.css";
  import { Segmented } from "../segmented";

  type Series = { label: string; values: readonly number[]; color?: string; area?: boolean };
  type Window = { label: string; start: number; end: number };
  let { labels, series, label, reference, unit = "", active = $bindable(0), ranges = [], annotations = [], range = $bindable(0) }: {
    labels: readonly string[]; series: readonly Series[]; label: string; unit?: string; active?: number;
    reference?: { value: number; label: string };
    ranges?: readonly Window[]; range?: number; annotations?: readonly { index: number; text: string }[];
  } = $props();

  const uid = $props.id();
  const palette = ["var(--blue)", "var(--amber)", "var(--green)", "var(--red)"];
  let hidden = $state<number[]>([]);
  const plots = $derived(series.map((s, i) => ({ ...s, color: s.color ?? palette[i % palette.length], i })));
  // The scale is shared across ranges and visibility changes.
  const low = $derived(series.reduce((v, s) => s.values.reduce((min, n) => Math.min(min, n), v), Math.min(0, reference?.value ?? 0)));
  const high = $derived(series.reduce((v, s) => s.values.reduce((max, n) => Math.max(max, n), v), Math.max(0, reference?.value ?? 0)) || (low === 0 ? 1 : 0));
  const invalidRange = $derived(ranges.find(r => !Number.isInteger(r.start) || !Number.isInteger(r.end)
    || r.start < 0 || r.end >= labels.length || r.start >= r.end));
  const start = $derived(ranges[range]?.start ?? 0);
  const end = $derived(ranges[range]?.end ?? labels.length - 1);
  const index = $derived(Math.max(start, Math.min(end, active)));
  const midpoint = $derived(Math.floor((start + end) / 2));
  const x = (i: number) => (i - start) / (end - start);
  const y = (v: number) => (high - v) / (high - low);
  const path = (s: Series) => "M" + s.values.slice(start, end + 1).map((v, i) => [x(start + i) * 1000, y(v) * 200].join(" ")).join(" L");
  const marks = $derived(annotations.filter(a => start <= a.index && a.index <= end));
  const visible = $derived(plots.filter(s => !hidden.includes(s.i)));
  const readout = $derived([labels[index], ...visible.map(s => s.label + " " + s.values[index] + unit)].join(", "));
  const axes = $derived([high, Number(((high + low) / 2).toPrecision(4)), low]);

  function inspect(e: PointerEvent & { currentTarget: HTMLInputElement }) {
    if (!e.isPrimary) return;
    const box = e.currentTarget.getBoundingClientRect();
    active = start + Math.round(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (end - start));
  }
</script>

<div data-slot="line-chart" class="folio-plot">
  {#if labels.length < 2 || !series.length}
    <span>At least two samples are needed.</span>
  {:else if series.some(s => s.values.length !== labels.length || !s.values.every(Number.isFinite))}
    <span>Each series needs one finite number per label.</span>
  {:else if reference && !Number.isFinite(reference.value)}
    <span>Use a finite number for the reference line.</span>
  {:else if invalidRange}
    <span>“{invalidRange.label}” must span at least two samples within this chart.</span>
  {:else}
    <div class="toolbar">
      <strong>{label}</strong>
      {#if ranges.length > 1}
        <div class="ranges">
          <Segmented label="Sample range" options={ranges.map((r, i) => ({ label: r.label, value: String(i) }))}
            value={String(range)} onchange={n => { range = Number(n); active = index; }}/>
        </div>
      {/if}
    </div>
    <div class="legend">
      <b>{labels[index]}</b>
      {#each plots as s}
        <button type="button" style:--tone={s.color} aria-pressed={!hidden.includes(s.i)}
          disabled={!hidden.includes(s.i) && hidden.length === series.length - 1}
          onclick={() => hidden = hidden.includes(s.i) ? hidden.filter(i => i !== s.i) : [...hidden, s.i]}>
          <i class:dash={s.i % 2 === 1}></i>{s.label} <strong>{s.values[index]}{unit}</strong>
        </button>
      {/each}
      {#if reference}<span class="reference-key">{reference.label}</span>{/if}
    </div>
    <div class="plot">
      <div class="scale">
        {#each axes as v}<span>{v}</span>{/each}
      </div>
      <div class="canvas">
        {#if reference}
          <div class="reference" style:top={y(reference.value) * 100 + "%"}></div>
        {/if}
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          {#each visible as s}
            {#if s.area}
              <defs>
                <linearGradient id={uid + "-" + s.i} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color={s.color} stop-opacity=".2"/>
                  <stop offset="100%" stop-color={s.color} stop-opacity=".02"/>
                </linearGradient>
              </defs>
              <path d={path(s) + " L1000 " + y(0) * 200 + " H0Z"} fill={"url(#" + uid + "-" + s.i + ")"}/>
            {/if}
            <path d={path(s)} fill="none" stroke={s.color} stroke-width="2" stroke-dasharray={s.i % 2 ? "6 3" : undefined} stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
          {/each}
        </svg>
        {#each marks as mark}
          <span class="annotation" style:left={x(mark.index) * 100 + "%"}></span>
        {/each}
        <div class="guide" style:left={x(index) * 100 + "%"}></div>
        {#each visible as s}
          <div class="dot" class:square={s.i % 2 === 1} style:left={x(index) * 100 + "%"} style:top={y(s.values[index]) * 100 + "%"} style:background={s.color}></div>
        {/each}
        <input type="range" aria-label={"Inspect " + label} min={start} max={end} value={index} aria-valuetext={readout}
          onpointermove={inspect} oninput={e => active = e.currentTarget.valueAsNumber}/>
        <div class="times">
          <span>{labels[start]}</span>
          {#if end - start > 1}<span class="middle" style:left={x(midpoint) * 100 + "%"}>{labels[midpoint]}</span>{/if}
          <span>{labels[end]}</span>
        </div>
      </div>
    </div>
    {#each marks as mark}
      <button type="button" class="note" aria-pressed={index === mark.index} onclick={() => active = mark.index}>
        <b>{labels[mark.index]}</b>{mark.text}
      </button>
    {/each}
  {/if}
</div>

<style>
  .toolbar, .legend, .legend button, .note, .times { display: flex; align-items: center; gap: 7px; }
  .toolbar, .times { justify-content: space-between; }
  .toolbar, .legend { flex-wrap: wrap; }
  .toolbar { font-size: var(--text-small); gap: 10px; }
  .legend { margin: 10px 0 24px; gap: 4px 16px; }
  button { text-align: left; cursor: pointer; }
  .reference-key {
    margin-inline-start: auto; display: flex; align-items: center; gap: 6px;
    font: var(--plot-axis); color: var(--ink-2); white-space: nowrap;
  }
  .reference { position: absolute; inset-inline: 0; }
  .reference-key::before { content: ""; width: 20px; }
  .reference, .reference-key::before { border-top: 1.5px dashed var(--ink-2); }
  .legend button { border-radius: 6px; padding: 5px 2px; color: var(--ink-2); }
  .legend button[aria-pressed="false"] { opacity: .5; text-decoration: line-through; }
  .legend button:disabled { cursor: default; }
  .legend i { width: 19px; border-top: 2px solid var(--tone); }
  .legend .dash { border-top-style: dashed; }
  .legend b { min-width: 5ch; font: var(--plot-axis); color: var(--ink-2); }
  .legend strong { color: var(--tone); min-width: 3ch; text-align: end; font: var(--plot-value); }
  @container (max-width: 390px) {
    .reference-key { flex-basis: 100%; }
    .legend { column-gap: 10px; }
    .legend button { gap: 4px; }
    .legend strong { font-size: var(--text-body); }
  }
  .plot { display: grid; grid-template-columns: max-content 1fr; gap: 12px; padding: 0 5px 34px 0; }
  .scale, .times { color: var(--muted); font: var(--plot-axis); }
  .scale { display: flex; flex-direction: column; justify-content: space-between; text-align: end; margin-block: -.72em; }
  .canvas { position: relative; height: var(--chart-height, 186px); background: var(--plot-grid), var(--plot-dots); border-bottom: 1px solid var(--line); }
  svg, input { width: 100%; height: 100%; position: absolute; inset: 0; }
  input { cursor: crosshair; opacity: 0; margin: 0; appearance: none; }
  input::-webkit-slider-thumb { appearance: none; width: 1px; height: 100%; }
  input::-moz-range-thumb { width: 1px; height: 100%; }
  .canvas:has(input:focus-visible) { outline: 2px solid var(--blue); outline-offset: 4px; }
  .times { position: absolute; inset: calc(100% + 8px) 0 auto; }
  .middle { position: absolute; transform: translateX(-50%); }
  .guide, .annotation { position: absolute; inset-block: 0; border-left: 1px solid var(--muted); }
  .annotation { border-left: 1px dashed var(--muted); }
  .dot { position: absolute; width: 11px; height: 11px; transform: translate(-50%, -50%); border-radius: 50%; border: 2px solid var(--paper); }
  .dot.square { border-radius: 2px; }
  .note { min-height: 36px; margin-top: 8px; color: var(--ink-2); gap: 10px; }
  .note b { font: var(--plot-axis); padding: 2px 6px; color: var(--blue); background: var(--blue-bg); border-radius: 4px; }
  .note[aria-pressed="true"] b { color: var(--on-accent); background: var(--blue); }
  .note:hover b { text-decoration: underline; }
  @media (scripting: none), print { .ranges, input { display: none; } button { pointer-events: none; } }
</style>
