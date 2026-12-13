<script lang="ts">
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";
  import { Button } from "../button";

  type Event = { label: string; start: number; end: number; detail?: string; color?: string };
  let { events, label, min, max, format = String, active = $bindable(0), zoom = $bindable(1), maxZoom = 16 }: {
    events: readonly Event[]; label: string; min: number; max: number; format?: (time: number) => string;
    active?: number; zoom?: number; maxZoom?: number;
  } = $props();

  const full = $derived(max - min);
  const width = $derived(full / Math.max(1, Math.min(maxZoom, zoom)));
  let center = $state<number | undefined>();
  const left = $derived(Math.min(max - width, Math.max(min, (center ?? (max + min) / 2) - width / 2)));
  const pct = (n: number) => n * 100 + "%";
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const pos = (n: number) => clamp((n - left) / width);
  const inView = (event: Event) => event.end > left && event.start < left + width;
  const selected = $derived(events[active] && inView(events[active]) ? events[active] : undefined);
  function pan(start: number) {
    center = start + width / 2;
    if (selected) return;
    const first = events.findIndex(inView);
    if (first >= 0) active = first;
  }
  function scale(factor: number) {
    center = selected && factor > 1
      ? (selected.start + selected.end) / 2 : left + width / 2;
    zoom = Math.max(1, Math.min(maxZoom, zoom * factor));
  }
  function pick(i: number) {
    active = i;
    const e = events[i];
    if (e.start < left || e.end > left + width) center = (e.start + e.end) / 2;
  }
</script>

<div data-slot="zoom-timeline">
  {#if !(max > min)}
    <span>The timeline must end after it starts.</span>
  {:else if !events.length}
    <span>No events</span>
  {:else}
    <div class="header">
      <strong>{label}</strong>
      <div class="zoom">
        <Button size="icon-sm" variant="outline" aria-label="Zoom out" disabled={zoom <= 1} onclick={() => scale(.5)}><Minus/></Button>
        <button class="reset" type="button" title="Fit full timeline" aria-label="Fit full timeline" onclick={() => zoom = 1}>{zoom}×</button>
        <Button size="icon-sm" variant="outline" aria-label="Zoom in" disabled={zoom >= maxZoom} onclick={() => scale(2)}><Plus/></Button>
      </div>
    </div>

    <div class="lanes">
      <div class="axis"><span>{format(left)}</span><span>{format(left + width)}</span></div>
      {#each events as event, i}
        {@const x = pos(event.start)}
        {@const right = pos(event.end)}
        <button class="lane" type="button" aria-pressed={selected === event} onclick={() => pick(i)}>
          <span class="name">{event.label}</span>
          <span class="track">
            <span class="interval" class:hidden-bar={!inView(event)} style:left={pct(x)} style:width={pct(right - x)}
              style:--tone={event.color ?? "var(--blue)"}></span>
          </span>
        </button>
      {/each}
    </div>
    <div class="overview">
      {#each events as event}
        <span class="sample" style:left={pct((event.start - min) / full)} style:width={pct((event.end - event.start) / full)}></span>
      {/each}
      <span class="window" style:left={pct((left - min) / full)} style:width={pct(width / full)}></span>
      <input type="range" style:--portion={pct(width / full)} min={min} max={max - width} step="any" value={left} disabled={width === full}
        aria-label="Pan timeline" aria-valuetext={format(left) + " to " + format(left + width)}
        oninput={event => pan(event.currentTarget.valueAsNumber)}/>
    </div>
    <div class="inspected" class:has-detail={events.some(e => e.detail)}>
      {#if selected}
        <b>{selected.label}</b><span>{format(selected.start)} to {format(selected.end)}</span>
        {#if selected.detail}<div>{selected.detail}</div>{/if}
      {:else}
        <span>No events in view</span>
      {/if}
    </div>
  {/if}
</div>

<style>
  [data-slot="zoom-timeline"] { font: 400 var(--text-label)/1.45 var(--sans); color: var(--ink); font-variant-numeric: tabular-nums; }
  .header, .zoom, .axis, .inspected { display: flex; align-items: center; justify-content: space-between; gap: 6px 10px; }
  .header, .inspected { flex-wrap: wrap; }
  strong { font-size: var(--text-small); }
  button { cursor: pointer; }
  .reset { min-width: 4ch; color: var(--ink-2); }
  .lanes { display: grid; grid-template-columns: minmax(0, max-content) minmax(45%, 1fr); column-gap: 12px; margin-top: 14px; }
  .axis { grid-column: 2; font-size: var(--text-caption); color: var(--muted); }
  .lane { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center; min-height: 36px; }
  .lane[aria-pressed="true"] .name { color: var(--blue); }
  @media (hover: hover) and (pointer: fine) { .lane:hover .name { color: var(--blue); } }
  .name { text-align: start; color: var(--ink-2); overflow-wrap: anywhere; line-height: 1.2; }
  .track {
    display: flex; align-items: center; align-self: stretch; position: relative; overflow: hidden;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / 25% 100%; border-right: 1px solid var(--line);
  }
  .track::before { content: ""; width: 100%; border-top: 1px solid var(--line); }
  .interval { position: absolute; height: 15px; min-width: 2px; border-radius: 4px; background: var(--tone); opacity: .42; }
  .interval.hidden-bar { visibility: hidden; }
  .lane[aria-pressed="true"] .interval { opacity: 1; }
  .overview { position: relative; display: flex; align-items: center; height: 28px; margin-top: 14px; background: var(--grey-bg); border-radius: 7px; }
  .sample, .window, input { position: absolute; }
  .sample { height: 8px; background: var(--muted); opacity: .3; border-radius: 3px; }
  .window { inset-block: 0; border: 1px solid var(--blue); border-radius: 7px; background: color-mix(in srgb, var(--blue) 10%, transparent); }
  .overview:has(input:disabled) .window { display: none; }
  input { inset: 0; opacity: 0; width: 100%; height: 100%; appearance: none; }
  input::-webkit-slider-thumb { appearance: none; width: var(--portion); height: 28px; }
  input::-moz-range-thumb { width: var(--portion); height: 28px; }
  input:enabled { cursor: ew-resize; }
  .overview:has(input:focus-visible) { outline: 2px solid var(--blue); outline-offset: 2px; }
  .inspected { margin-top: 16px; color: var(--ink-2); }
  .inspected.has-detail { min-height: calc(2lh + 6px); }
  .inspected div { width: 100%; color: var(--muted); }
  @media (prefers-reduced-motion: no-preference) { .interval { transition: opacity var(--dur-short); } }
  @media (scripting: none), print { .overview, .zoom { display: none; } }
</style>
