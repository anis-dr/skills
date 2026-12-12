<script lang="ts">
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";

  let { value = $bindable(), label, min, max, step = 1, unit = "", onchange }: {
    value: number; label: string; min: number; max: number; step?: number;
    unit?: string; onchange?: (next: number) => void;
  } = $props();

  const id = $props.id();
  const precision = $derived(Math.max(...[min, step].map(n => String(n).split(".")[1]?.length ?? 0)));
  let trigger: HTMLButtonElement;
  let panel: HTMLSpanElement;
  let drag: { id: number; x: number; start: number } | undefined;
  let moved = false;
  let open = $state(false);

  function set(n: number) {
    const snapped = min + Math.round((n - min) / step) * step;
    const result = Number(Math.max(min, Math.min(max, snapped)).toFixed(precision));
    if (result === value) return;
    value = result;
    onchange?.(value);
  }

  function position() {
    const b = trigger.getBoundingClientRect();
    const x = b.left + (b.width - panel.offsetWidth) / 2;
    panel.style.left = Math.max(8, Math.min(x, innerWidth - panel.offsetWidth - 8)) + "px";
    const above = b.top - panel.offsetHeight - 8;
    panel.style.top = Math.max(8, Math.min(innerHeight - panel.offsetHeight - 8, above >= 8 ? above : b.bottom + 8)) + "px";
  }

  $effect(() => {
    if (!open) return;
    position();
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  });

  function key(event: KeyboardEvent) {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") set(value - step);
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") set(value + step);
    else if (event.key === "Home") set(min);
    else if (event.key === "End") set(max);
    else return;
    event.preventDefault();
  }
</script>

<span data-slot="inline-variable">
  <button type="button" class="trigger" bind:this={trigger} popovertarget={id}
    aria-label={label + ", " + value + " " + unit} onkeydown={key}
    onpointerdown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      drag = { id: e.pointerId, x: e.clientX, start: value };
      trigger.setPointerCapture(e.pointerId);
    }}
    onpointermove={e => {
      if (!drag || drag.id !== e.pointerId) return;
      const ticks = Math.round((e.clientX - drag.x) / 8);
      if (ticks) moved = true;
      set(drag.start + ticks * step);
    }}
    onlostpointercapture={() => drag = undefined}
    onclick={e => { if (moved && e.detail) e.preventDefault(); }}>
    {value}{unit ? " " + unit : ""}
  </button>
  <span class="panel" popover="auto" {id} bind:this={panel} ontoggle={e => open = e.newState === "open"}>
    <span class="caption">{label}<strong>{value} {unit}</strong></span>
    <span class="controls">
      <button type="button" disabled={value <= min} aria-label={"Decrease " + label} onclick={() => set(value - step)}><Minus size={15}/></button>
      <input type="range" {min} {max} {step} {value} aria-label={label} oninput={e => set(e.currentTarget.valueAsNumber)}/>
      <button type="button" disabled={value >= max} aria-label={"Increase " + label} onclick={() => set(value + step)}><Plus size={15}/></button>
    </span>
  </span>
</span>

<style>
  [data-slot="inline-variable"] { display: inline; font-variant-numeric: tabular-nums; }
  .trigger {
    display: inline-block; vertical-align: baseline; line-height: 1.3;
    color: var(--blue); font-weight: 600; border-bottom: 1px dashed currentColor;
    cursor: ew-resize; touch-action: pan-y; user-select: none; white-space: nowrap;
  }
  .trigger:hover, .trigger:active { border-bottom-style: solid; }
  .panel {
    position: fixed; inset: auto; margin: 0; width: min(260px, 100vw - 16px);
    border: 1px solid var(--line); border-radius: 12px; padding: 12px;
    color: var(--ink); background: var(--paper); box-shadow: 0 4px 22px rgb(0 0 0 / .14);
    font: 450 var(--text-label)/1.5 var(--sans);
  }
  .caption, .controls { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .caption { margin: 0 3px 8px; color: var(--muted); }
  strong { color: var(--ink); }
  input { flex: 1; min-width: 0; accent-color: var(--blue); cursor: pointer; }
  .controls button { padding: 8px; border-radius: 7px; color: var(--ink); background: var(--grey-bg); cursor: pointer; }
  .controls button:disabled { opacity: .4; }
  @media (scripting: none), print {
    .trigger { color: inherit; border: none; pointer-events: none; }
    .panel { display: none; }
  }
</style>
