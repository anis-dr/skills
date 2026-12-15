<script lang="ts">
  type Bounds = readonly [number, number];
  type Curve = {
    label: string;
    fn: (x: number) => number;
    color?: string;
    breaks?: readonly number[];
  };
  let { label, curves, domain, range, x = $bindable(), steps = 100, points = [], showValues = true }: {
    label: string;
    curves: readonly Curve[];
    domain: Bounds;
    range: Bounds;
    x?: number;
    steps?: number;
    points?: readonly Bounds[];
    showValues?: boolean;
  } = $props();

  const palette = ["var(--blue)", "var(--amber)", "var(--green)", "var(--red)"];
  const valid = ([a, b]: Bounds) => b > a && Number.isFinite(b - a);
  const within = (v: number, [a, b]: Bounds) => a <= v && v <= b;
  const fraction = (v: number, [a, b]: Bounds) => (v - a) / (b - a);
  const at = ([a, b]: Bounds, t: number) => t === 1 ? b : a + t * (b - a);
  const format = (v: number) => Number.isFinite(v) ? String(Number(v.toPrecision(6))).replaceAll("-", "−") : "undefined";
  const ticks = (bounds: Bounds) => [0, .25, .5, .75, 1].map(t => format(at(bounds, t)));
  const horizontal = $derived(ticks(domain));
  const value = (curve: Curve, n: number) => curve.breaks?.includes(n) ? NaN : curve.fn(n);
  const selected = $derived(x ?? at(domain, .5));
  const plots = $derived(curves.map((curve, i) => ({
    ...curve, color: curve.color ?? palette[i % palette.length], path: trace(curve),
  })));
  const values = $derived(plots.map(curve => value(curve, selected)));
  const readout = $derived(plots.map((curve, i) => curve.label + " = " + format(values[i])).join(", "));

  // Sample the curve independently of the slider. Never bridge a hole, a declared break
  // between samples or a jump from beyond one vertical limit to beyond the other.
  function trace(curve: Curve) {
    if (!valid(domain) || !valid(range)) return "";
    let path = "";
    let previous = NaN;
    let lastX = domain[0];
    for (let i = 0; i <= 512; i++) {
      const n = at(domain, i / 512);
      const height = fraction(value(curve, n), range);
      const gap = !Number.isFinite(previous) || curve.breaks?.some(b => lastX < b && b <= n)
        || (height > 1 && previous < 0) || (height < 0 && previous > 1);
      if (Number.isFinite(height)) {
        // Bound offscreen coordinates even next to a pole. The SVG clips at the plot edges.
        const y = Math.max(-1, Math.min(2, 1 - height));
        path += (gap ? "M" : "L") + i + " " + (y * 512).toFixed(2);
      }
      previous = height;
      lastX = n;
    }
    return path;
  }

  function choose(t: number) {
    const index = Math.round(Math.min(1, Math.max(0, t)) * steps);
    const n = at(domain, index / steps);
    // Suppress floating point noise on decimal steps without rounding an endpoint past the domain.
    const rounded = Number(n.toPrecision(13));
    x = index > 0 && index < steps && within(rounded, domain) ? rounded : n;
  }

  function inspect(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (!event.isPrimary || !(event.buttons & 1)) return;
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    choose((event.clientX - box.left) / box.width);
  }
</script>

<div data-slot="function-plot" role="group" aria-label={label}>
  {#if !valid(domain) || !valid(range) || !within(selected, domain)}
    <span>Use increasing finite bounds and an x inside the domain.</span>
  {:else if !curves.length || !Number.isSafeInteger(steps) || steps < 1}
    <span>Supply at least one curve and a positive integer for steps.</span>
  {:else}
    <div class="legend">
      {#each plots as curve, i}
        <span><i style:--tone={curve.color}></i>{curve.label} {#if showValues}<b>{format(values[i])}</b>{/if}</span>
      {/each}
    </div>
    <div class="chart" aria-hidden="true">
      <div class="scale">
        {#each ticks(range).reverse() as tick}<span>{tick}</span>{/each}
      </div>
      <div class="field" onpointerdown={inspect} onpointermove={inspect}>
        <svg viewBox="0 0 512 512" preserveAspectRatio="none">
          <path class="grid" d="M0 0H512V512H0Z M128 0V512 M256 0V512 M384 0V512 M0 128H512 M0 256H512 M0 384H512"/>
          {#if within(0, range)}<path class="axis" d="M0 {(1-fraction(0, range))*512}h512"/>{/if}
          {#if within(0, domain)}<path class="axis" d="M{fraction(0, domain)*512} 0v512"/>{/if}
          {#each plots as curve}
            <path class="curve" d={curve.path} stroke={curve.color}/>
          {/each}
        </svg>
        <div class="guide" style:left={fraction(selected, domain) * 100 + "%"}></div>
        {#each points as [px, py]}
          {#if within(px, domain) && within(py, range)}
            <i class="dot" style:left={fraction(px, domain)*100+"%"} style:bottom={fraction(py, range)*100+"%"}></i>
          {/if}
        {/each}
        {#each values as y, i}
          {#if within(y, range)}
            <i class="dot" style:--tone={plots[i].color} style:left={fraction(selected, domain)*100+"%"} style:bottom={fraction(y, range)*100+"%"}></i>
          {/if}
        {/each}
        <div class="ticks" class:long={horizontal.some(t => t.length > 4)}>
          {#each horizontal as tick}<span>{tick}</span>{/each}
        </div>
      </div>
    </div>
    <label>
      <b>x = {format(selected)}</b>
      <input type="range" min="0" max={steps} value={Math.round(fraction(selected, domain)*steps)}
        aria-label={"Inspect " + label} aria-valuetext={"x = " + format(selected) + ", " + readout}
        oninput={e => choose(e.currentTarget.valueAsNumber / steps)}/>
    </label>
  {/if}
</div>

<style>
  [data-slot="function-plot"] { container-type: inline-size; font: 450 var(--text-small)/1.4 var(--sans); font-variant-numeric: tabular-nums; }
  .legend, .legend span, label { display: flex; align-items: center; gap: 7px; }
  .legend { flex-wrap: wrap; gap: 6px 24px; color: var(--ink-2); }
  .legend span { overflow-wrap: anywhere; }
  i { display: block; background: var(--tone, var(--ink)); }
  .legend i { width: 16px; height: 3px; border-radius: 2px; }
  .legend b { min-width: 12ch; }
  b { font-weight: 600; color: var(--ink); }
  .chart { display: grid; grid-template-columns: max-content 1fr; gap: 12px; margin: 24px 6px 36px 0; }
  .field { position: relative; container-type: inline-size; height: clamp(190px, 50cqi, 300px); touch-action: pan-y; cursor: crosshair; }
  svg { display: block; width: 100%; height: 100%; overflow: hidden; }
  path { fill: none; vector-effect: non-scaling-stroke; }
  .grid { stroke: var(--line); }
  .axis { stroke: var(--input); }
  .curve { stroke-width: 2.25; stroke-linejoin: round; }
  .scale, .ticks { display: flex; justify-content: space-between; color: var(--muted); font-size: var(--text-caption); }
  .scale { flex-direction: column; align-items: end; line-height: 0; }
  .ticks { position: absolute; inset: calc(100% + 7px) 0 auto; }
  .ticks span { width: 0; display: flex; justify-content: center; }
  .ticks span:first-child { justify-content: start; }
  .ticks span:last-child { justify-content: end; }
  .guide { position: absolute; inset-block: 0; border-left: 1px dashed var(--muted); }
  .dot { position: absolute; width: 12px; height: 12px; border: 2px solid var(--bg); border-radius: 50%; transform: translate(-50%, 50%); }
  label { gap: 16px; }
  label b { min-width: 14ch; }
  input { flex: 1; min-width: 0; height: 32px; accent-color: var(--blue); cursor: pointer; }
  @container (max-width: 500px) { .ticks.long span:nth-child(even) { visibility: hidden; } }
  @container (max-width: 240px) { .ticks span:nth-child(even) { visibility: hidden; } }
</style>
