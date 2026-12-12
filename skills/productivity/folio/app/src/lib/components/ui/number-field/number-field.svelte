<script lang="ts">
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";

  let { value = $bindable(), label, min, max, step = 1, unit = "", onchange }: {
    value: number;
    label: string;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onchange?: (next: number) => void;
  } = $props();

  const id = $props.id();
  let drag = $state<{ x: number; start: number; id: number } | null>(null);
  let scrubbed = false;
  const precision = $derived(Math.max(...[min, step].map(n => String(n).split(".")[1]?.length ?? 0)));
  const digits = $derived(Math.max(min.toFixed(precision).length, max.toFixed(precision).length));
  function set(next: number) {
    if (!Number.isFinite(next)) return;
    const snapped = min + Math.round((next - min) / step) * step;
    const result = Number(Math.min(max, Math.max(min, snapped)).toFixed(precision));
    if (result === value) return;
    value = result;
    onchange?.(result);
  }

  function start(event: PointerEvent & { currentTarget: HTMLLabelElement }) {
    if (!event.isPrimary || event.button !== 0) return;
    scrubbed = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, start: value, id: event.pointerId };
  }
  function move(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const ticks = Math.round((event.clientX - drag.x) / 6);
    if (ticks) scrubbed = true;
    set(drag.start + ticks * step);
  }
</script>

<div data-slot="number-field" class:dragging={!!drag}>
  <label for={id} onpointerdown={start} onpointermove={move} onlostpointercapture={() => drag = null}
    onclickcapture={event => { if (scrubbed && event.detail) event.preventDefault(); }}>
    {label}
  </label>
  <div class="box">
    <button type="button" aria-label={"Decrease " + label} disabled={value <= min} onclick={() => set(value - step)}><Minus size={14}/></button>
    <input {id} type="number" {min} {max} {step} value={value} style:width={digits + 1 + "ch"}
      onchange={e => { set(e.currentTarget.valueAsNumber); e.currentTarget.value = String(value); }}
      onkeydown={e => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") { e.currentTarget.value = String(value); e.currentTarget.blur(); }
      }}/>
    {#if unit}<span>{unit}</span>{/if}
    <button type="button" aria-label={"Increase " + label} disabled={value >= max} onclick={() => set(value + step)}><Plus size={14}/></button>
  </div>
</div>

<style>
  [data-slot="number-field"], .box, button { display: inline-flex; align-items: center; }
  [data-slot="number-field"] { flex-wrap: wrap; gap: 6px 12px; font-size: var(--text-label); justify-content: space-between; max-width: 100%; }
  label { cursor: ew-resize; touch-action: pan-y; user-select: none; color: var(--ink-2); font-weight: 500; }
  .box {
    border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent);
    border-radius: 8px;
    background: var(--paper);
    box-shadow: 0 1px 2px rgb(0 0 0 / .04);
  }
  .dragging .box, .box:focus-within { box-shadow: 0 0 0 3px var(--blue-bg); border-color: var(--blue); }
  .dragging label, label:hover { color: var(--blue); }
  button { height: 30px; width: 30px; justify-content: center; border-radius: 7px; cursor: pointer; touch-action: manipulation; }
  button:hover:enabled { background: var(--tint); }
  button:active:enabled { color: var(--blue); }
  button:disabled { opacity: .3; cursor: default; }
  input { text-align: center; min-width: 3ch; font: 550 var(--text-small)/1 var(--sans); font-variant-numeric: tabular-nums; appearance: textfield; outline: none; }
  input::-webkit-inner-spin-button, input::-webkit-outer-spin-button { appearance: none; margin: 0; }
  span { margin-inline: 2px 5px; color: var(--muted); }
  @media (scripting: none), print {
    button { display: none; }
    .box { border: none; background: none; }
    input { pointer-events: none; }
  }
</style>
