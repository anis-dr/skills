<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import { Playback } from "$ui/playback";
  import RotateCcwIcon from "@lucide/svelte/icons/rotate-ccw";
  import ShuffleIcon from "@lucide/svelte/icons/shuffle";
  import { Button } from "$ui/button";
  import { Slider } from "$ui/slider";
  import * as Tabs from "$ui/tabs";

  export type Strategy = "fixed" | "exponential" | "equal" | "full";

  type Outcome = "ok" | "outage" | "overload";
  type Attempt = { client: number; t: number; bucket: number; outcome: Outcome };

  const T_MAX = 16;
  const BUCKET_DT = 0.5;
  const BUCKET_COUNT = T_MAX / BUCKET_DT;
  const MAX_RETRIES = 5;
  const CAP_WAIT = 12;
  const FLOOR = 0.08;

  const strategies: { id: Strategy; label: string; rule: string }[] = [
    { id: "fixed", label: "Fixed", rule: "Wait the same length of time after every failure." },
    { id: "exponential", label: "Backoff", rule: "Double the wait after each failure, up to 12 seconds." },
    { id: "equal", label: "Equal jitter", rule: "Pick a delay in the second half of each window." },
    { id: "full", label: "Full jitter", rule: "Draw from the whole window, with an 80 ms minimum." },
  ];

  // The chart and the simulator use the same bounds. Full jitter clamps short draws to the floor.
  function limits(id: Strategy, base: number, retry: number) {
    const max = id === "fixed" ? base : Math.min(CAP_WAIT, base * 2 ** retry);
    const min = id === "equal" ? max / 2 : id === "full" ? FLOOR : max;
    return { min, max };
  }

  // Deterministic PRNG (Mulberry32) so prerendered HTML matches client hydration cleanly.
  const mulberry32 = (seed: number) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  function count(attempts: Attempt[], until: number) {
    const bins = Array.from({ length: BUCKET_COUNT }, () => ({ ok: 0, outage: 0, overload: 0, total: 0 }));
    const totals = { ok: 0, outage: 0, overload: 0 };
    for (const event of attempts) {
      if (event.t > until) break;
      bins[event.bucket][event.outcome]++;
      bins[event.bucket].total++;
      totals[event.outcome]++;
    }
    return { bins, totals };
  }

  function simulate(id: Strategy, clients: number, base: number, outage: number, capacity: number, seed: number) {
    const random = mulberry32(seed * 2654435761 + id.length * 97);
    const queue = Array.from({ length: clients }, (_, client) => ({ client, retry: 0, t: (client / clients) * 0.06 }));
    const accepted = new Int32Array(BUCKET_COUNT);
    const events: Attempt[] = [];
    const runs = Array.from({ length: clients }, (): Attempt[] => []);
    const successes: number[] = [];

    // Process arrivals in time order. Failures can schedule another attempt in the same half second.
    while (queue.length) {
      queue.sort((a, b) => a.t - b.t);
      const { client, retry, t } = queue.shift()!;
      if (t >= T_MAX) break;
      const bucket = Math.floor(t / BUCKET_DT);
      const outcome: Outcome = t < outage ? "outage" : accepted[bucket] < capacity ? "ok" : "overload";
      const event = { client, t, bucket, outcome };
      events.push(event);
      runs[client].push(event);
      if (outcome === "ok") {
        accepted[bucket]++;
        successes.push(t);
      } else if (retry < MAX_RETRIES) {
        const { min, max } = limits(id, base, retry);
        const wait = id === "full" ? Math.max(min, random() * max) : min + random() * (max - min);
        queue.push({ client, retry: retry + 1, t: t + wait });
      }
    }

    const { bins, totals } = count(events, T_MAX);
    const peak = Math.max(...bins.slice(outage / BUCKET_DT).map(b => b.total));
    // Use the original client count. A run with too few successes has no observed 95th percentile.
    const p95 = successes[Math.ceil(clients * 0.95) - 1];
    return { events, runs, bins, totals, peak, p95 };
  }

  let {
    strategy = $bindable<Strategy>("exponential"),
    clients = $bindable(20),
    base = $bindable(1),
    outage = $bindable(2),
    capacity = $bindable(6),
  }: {
    strategy?: Strategy;
    clients?: number;
    base?: number;
    outage?: number;
    capacity?: number;
  } = $props();

  let seed = $state(7);
  let cursor = $state(T_MAX);
  let playing = $state(false);
  let inspected = $state<number | null>(null);
  let pressX: number | null = null;
  let dragging = false;

  const comparison = $derived(strategies.map(s => ({ ...s, ...simulate(s.id, clients, base, outage, capacity, seed) })));
  const run = $derived(comparison.find(s => s.id === strategy)!);
  const live = $derived(cursor === T_MAX ? run : count(run.events, cursor));
  const recovery = $derived(run.events.find(event => event.t >= outage));
  const bucket = $derived(inspected ?? Math.min(BUCKET_COUNT - 1, Math.floor(cursor / BUCKET_DT)));
  const sample = $derived(live.bins[bucket]);
  const next = $derived(run.events.find(event => event.t > cursor));
  const waiting = $derived(clients - live.totals.ok);
  // Keep the same vertical scale when switching schedules.
  const maxLoad = $derived(Math.max(capacity + 2, ...comparison.flatMap(row => row.bins.map(b => b.total))));
  const windows = $derived(Array.from({ length: MAX_RETRIES }, (_, i) => limits(strategy, base, i)));
  const jitter = $derived(strategy === "equal" || strategy === "full");
  const isDefault = $derived(
    strategy === "exponential" && clients === 20 && base === 1 && outage === 2 && capacity === 6 && seed === 7 && cursor === T_MAX
  );

  // Switching schedules should always show the full result for the new settings.
  function finish() {
    playing = false;
    cursor = T_MAX;
    inspected = null;
  }

  function reset() {
    strategy = "exponential";
    clients = 20;
    base = 1;
    outage = 2;
    capacity = 6;
    seed = 7;
    finish();
  }

  function seek(seconds: number) {
    playing = false;
    cursor = seconds;
    inspected = null;
  }

  function inspect(event: PointerEvent) {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    if (pressX !== null && Math.abs(event.clientX - pressX) > 4) dragging = true;
    if (dragging) seek(ratio * T_MAX);
    inspected = Math.min(BUCKET_COUNT - 1, Math.floor(ratio * BUCKET_COUNT));
  }

  function startDrag(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    pressX = event.clientX;
    inspect(event);
  }

  function stopDrag(event: PointerEvent) {
    pressX = null;
    if (dragging || event.type === "pointercancel") inspected = null;
    dragging = false;
  }

  const timeX = (t: number) => (t / T_MAX) * 100 + "%";
  const waitX = (t: number) => (t / CAP_WAIT) * 100 + "%";
</script>

{#snippet timeAxis()}
  <div class="axis" aria-hidden="true">
    {#each [0, 4, 8, 12, 16] as t}<span style:left={timeX(t)}>{t}s</span>{/each}
  </div>
{/snippet}

<section class="simulation" aria-label="Retry simulation">
  <div class="stage">
    <Tabs.Root class="gap-0" value={strategy} onValueChange={(value) => { strategy = value as Strategy; finish(); }}>
      <Tabs.List aria-label="Retry schedule" class="w-full max-w-[420px]">
        {#each strategies as choice}
          <Tabs.Trigger class="px-1 sm:px-3" value={choice.id}>{choice.label}</Tabs.Trigger>
        {/each}
      </Tabs.List>
      <strong class="static">{run.label}</strong>
      {#each strategies as choice}
        <Tabs.Content value={choice.id}>
          <div class="metrics">
            <div><span class="ok">Served</span><b>{live.totals.ok}<small> / {clients}</small></b></div>
            <div><span class="overload">Over limit</span><b>{live.totals.overload}</b></div>
            <div><span class="outage">Offline</span><b>{live.totals.outage}</b></div>
          </div>
        </Tabs.Content>
      {/each}
    </Tabs.Root>

    <div class="heading">
      <span>Requests per half second</span>
      <span class="limit">Limit {capacity}</span>
    </div>
    <div class="plot">
      <div class="scale" aria-hidden="true">
        {#if (maxLoad - capacity) / maxLoad > 0.1}<span style:bottom="100%">{maxLoad}</span>{/if}
        <span style:bottom={capacity / maxLoad * 100 + "%"}>{capacity}</span>
        {#if capacity / maxLoad > 0.1}<span style:bottom="0">0</span>{/if}
      </div>
      <div
        class="bars" class:complete={cursor === T_MAX} role="img" aria-label="Requests in each half second, stacked by outcome. The server comes online at {outage} seconds. The dashed line marks capacity."
        onpointerdown={startDrag} onpointermove={inspect} onpointerup={stopDrag} onpointercancel={stopDrag}
        onpointerleave={e => { if (e.pointerType === "mouse" && pressX === null) inspected = null; }}
      >
        <div class="offline" style:width={timeX(outage)}></div>
        <div class="online" style:left={timeX(outage)}><span>Online at {outage}s</span></div>
        {#each live.bins as bin, index}
          <div class="bin" class:hot={index === bucket && (inspected !== null || cursor < T_MAX)}>
            {#each ["ok", "overload", "outage"] as outcome}
              <div class={outcome} style:height={bin[outcome as Outcome] / maxLoad * 100 + "%"}></div>
            {/each}
          </div>
        {/each}
        <div class="rule" style:left={timeX(outage)} style:bottom={capacity / maxLoad * 100 + "%"}></div>
        {#if cursor < T_MAX}<div class="needle" style:left={timeX(cursor)}></div>{/if}
      </div>
      {@render timeAxis()}
    </div>

    <div class="readout">
      {#if playing && inspected === null && !sample.total && next}
        <span>{waiting} waiting</span>
        <span>Next retry in {(Math.ceil((next.t - cursor) * 10) / 10).toFixed(1)}s</span>
      {:else if inspected !== null || cursor < T_MAX}
        <span>{bucket * BUCKET_DT}–{(bucket + 1) * BUCKET_DT}s</span>
        {#if bucket * BUCKET_DT > cursor}
          <span>Not reached yet</span>
        {:else if bucket * BUCKET_DT < outage}
          <span>{sample.outage} offline</span>
        {:else}
          <span>{sample.ok} served · {sample.overload} rejected</span>
        {/if}
      {:else}
        <span>{recovery ? "First online retry at " + Number(recovery.t.toFixed(3)) + "s" : "No retry after recovery"}</span>
        <span>{waiting} waiting</span>
      {/if}
    </div>
    <div class="transport" role="group" aria-label="Simulation playback" onpointerdown={() => inspected = null} onfocusin={() => inspected = null}>
      <Playback duration={T_MAX} speed={2.5} step={0.1} bind:value={cursor} bind:playing label="Time in seconds"/>
      <Button size="icon-sm" variant="ghost" disabled={isDefault} title="Reset all settings" aria-label="Reset simulation" onclick={reset}>
        <RotateCcwIcon />
      </Button>
    </div>
  </div>

  <div class="waits">
    <div class="heading"><strong>Wait before each retry</strong><span>0 to {CAP_WAIT} s</span></div>
    <p>{run.rule}</p>
    {#each windows as window, i}
      <div class="wait">
        <span>Retry {i + 1}</span>
        <div class="track">
          {#if window.min === window.max}
            <i class="point" style:left={waitX(window.max)}></i>
          {:else}
            <i class="range" style:left={waitX(window.min)} style:width={waitX(window.max - window.min)}></i>
          {/if}
        </div>
        <span>{window.min === window.max ? window.max : window.min + " to " + window.max} s</span>
      </div>
    {/each}
  </div>

  <details class="settings">
    <summary>Settings <span>{clients} clients, {outage} s outage</span><ChevronDown /></summary>
    <div class="controls">
      <div><div class="heading">Clients <b>{clients}</b></div>
        <Slider type="single" min={8} max={24} step={2} value={clients} onValueChange={v => { clients = v; finish(); }} aria-label="Clients" /></div>
      <div><div class="heading">Capacity <b>{capacity} per 0.5 s</b></div>
        <Slider type="single" min={2} max={12} value={capacity} onValueChange={v => { capacity = v; finish(); }} aria-label="Capacity" /></div>
      <div><div class="heading">Outage <b>{outage} s</b></div>
        <Slider type="single" min={0.5} max={4.5} step={0.5} value={outage} onValueChange={v => { outage = v; finish(); }} aria-label="Outage" /></div>
      <div><div class="heading">Base wait <b>{base} s</b></div>
        <Slider type="single" min={0.5} max={2} step={0.25} value={base} onValueChange={v => { base = v; finish(); }} aria-label="Base wait" /></div>
    </div>
    <Button size="sm" variant="outline" class="mb-4" disabled={!jitter} onclick={() => { seed++; finish(); }}><ShuffleIcon />Resample jitter</Button>
  </details>

  <details>
    <summary>Client timeline <ChevronDown /></summary>
    <p>Each dot is one request. The line ends at the last attempt shown for that client.</p>
    <div class="lanes">
      <svg width="100%" height={clients * 12} role="img" aria-label="One row of requests per client">
        {#each run.runs as events, index}
          {@const y = index * 12 + 6}
          {#if !index || (index + 1) % 5 === 0}
            <text x="0" y={y + 4}>{index + 1}</text>
          {/if}
          <svg x="24" width="calc(100% - 36px)" overflow="visible">
            <line x1="0" x2="100%" y1={y} y2={y} stroke="var(--line)" />
            <line x1="0" x2={timeX(Math.min(events[events.length - 1].t, cursor))} y1={y} y2={y} stroke="var(--muted)" />
            {#each events as event}
              {#if event.t <= cursor}
                <circle cx={timeX(event.t)} cy={y} r="3" class={event.outcome} />
              {/if}
            {/each}
          </svg>
        {/each}
      </svg>
      {@render timeAxis()}
    </div>
  </details>

  <details>
    <summary>Compare all schedules <ChevronDown /></summary>
    <table>
      <thead><tr><th>Schedule</th><th>Peak</th><th>Over limit</th><th>Served</th><th>p95</th></tr></thead>
      <tbody>
        {#each comparison as row}
          <tr class:chosen={row.id === strategy}>
            <th scope="row">{row.label}</th><td>{row.peak}</td><td>{row.totals.overload}</td>
            <td>{row.totals.ok}/{clients}</td><td>{row.p95 === undefined ? "n/a" : row.p95.toFixed(1) + "s"}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <p>These totals cover all 16 seconds. Peak counts requests in the busiest half second after recovery. The p95 column shows when 95% of clients have succeeded, if they get there.</p>
  </details>
</section>

<style>
  .simulation {
    container-type: inline-size;
    margin: 26px 0 38px;
    font-size: var(--text-small);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    color: var(--ink);
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }
  .stage, .waits { padding: var(--panel-inset); }
  .stage { padding-bottom: 16px; }
  .transport, .heading, summary, .metrics span, .limit { display: flex; align-items: center; }
  .static { display: none; }
  .metrics { display: grid; grid-template-columns: 38% 36% 26%; margin: 22px 0 24px; }
  .metrics span, .heading, .transport, .wait, summary span, p { font-size: var(--text-label); }
  .metrics span { gap: 6px; color: var(--ink-2); }
  .metrics span::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--tone); }
  .metrics b { font-family: var(--mono); display: block; margin-top: 3px; font-size: 1.625rem; font-weight: 600; letter-spacing: -.04em; line-height: 1.15; }
  .metrics small { margin-inline-start: .2em; color: var(--muted); font-size: 1rem; font-weight: 450; letter-spacing: -.015em; }
  .ok { --tone: var(--blue); }
  .overload { --tone: var(--red); }
  .outage { --tone: color-mix(in srgb, var(--muted) 78%, var(--paper)); }
  .heading { justify-content: space-between; gap: 8px; color: var(--ink-2); }
  .limit { gap: 6px; white-space: nowrap; color: var(--muted); }
  .limit::before { content: ""; width: 18px; border-top: 1px dashed var(--ink-2); }
  .plot, .lanes { position: relative; padding-inline: 24px 12px; }
  .plot { margin-top: 36px; }
  .bars {
    height: 144px;
    display: grid;
    grid-template-columns: repeat(32, 1fr);
    position: relative;
    isolation: isolate;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / 25% 100%;
    border-block: 1px solid var(--line);
    border-right: 1px solid var(--line);
    touch-action: pan-y;
    user-select: none;
    cursor: crosshair;
  }
  .offline, .rule, .needle { position: absolute; pointer-events: none; }
  .offline { inset: 0 auto 0 0; background: var(--tint); z-index: -1; }
  .online { position: absolute; top: -6px; bottom: 0; border-left: 1px solid var(--ink-2); pointer-events: none; }
  .online span { position: absolute; bottom: 100%; left: -1px; white-space: nowrap; font: 500 var(--text-caption)/1.6 var(--mono); }
  .bin { display: flex; flex-direction: column-reverse; padding-inline: clamp(1px, .3cqw, 3px); }
  .bin.hot { background: var(--tint); }
  .bin > div { background: var(--tone); border-radius: 2px; }
  .bin .overload, .metrics .overload::before {
    background: repeating-linear-gradient(135deg, transparent 0 3px, color-mix(in srgb, var(--paper) 55%, transparent) 3px 4px), var(--tone);
  }
  .rule { right: 0; border-top: 1px dashed var(--ink-2); opacity: .75; }
  .needle { top: -3px; bottom: 0; width: 1px; background: var(--ink); }
  .needle::before { content: ""; position: absolute; left: -2px; width: 5px; height: 5px; border-radius: 50%; background: inherit; }
  .axis, .scale { position: relative; font-size: var(--text-caption); color: var(--muted); }
  .scale { position: absolute; inset: 0 auto 25px 0; }
  .scale span { position: absolute; transform: translateY(50%); }
  .axis { height: 25px; }
  .axis span { position: absolute; top: 6px; transform: translateX(-50%); }
  .readout {
    display: flex; justify-content: space-between; align-items: center; gap: 6px; color: var(--ink-2);
    font: 500 var(--text-caption)/1.5 var(--mono); min-height: 1.5em; margin-block: 6px 12px;
  }
  .readout > :last-child { white-space: nowrap; }
  .transport { gap: 12px; border-top: 1px solid var(--line); padding-top: 12px; }
  .transport :global([data-slot="playback"]) { flex: 1; min-width: 0; }
  .waits, details { border-top: 1px solid var(--line); }
  .waits { background: var(--code-bg); }
  .waits strong { color: var(--ink); font-size: var(--text-small); }
  .waits .heading > span, p, summary span { color: var(--muted); }
  p { margin: 4px 0 14px; text-wrap: pretty; }
  .wait { display: grid; grid-template-columns: 3.6em 1fr 8.4em; gap: 12px; align-items: center; min-height: 24px; }
  .wait > :last-child { text-align: right; }
  .track { position: relative; height: 3px; border-radius: 2px; background: var(--line); }
  .track i { position: absolute; top: 50%; background: var(--blue); }
  .point { width: 3px; height: 13px; border-radius: 2px; transform: translate(-50%, -50%); }
  .range { height: 8px; min-width: 2px; transform: translateY(-50%); border-radius: 3px; }
  details { padding-inline: var(--panel-inset); }
  summary { gap: 10px; cursor: pointer; font-weight: 550; padding-block: 13px; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  summary span { margin-left: auto; font-weight: 400; }
  summary :global(svg) { margin-left: auto; width: 16px; height: 16px; color: var(--muted); }
  summary span + :global(svg) { margin-left: 0; }
  details[open] summary :global(svg) { transform: rotate(180deg); }
  details p { margin: 0; padding-bottom: 16px; }
  .controls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 28px; margin-block: 6px 16px; }
  .controls b { font-weight: 550; }
  .lanes { padding-left: 0; padding-right: 0; margin-bottom: 12px; }
  .lanes :global(.axis) { margin-inline: 24px 12px; }
  .lanes text { font-size: var(--text-caption); fill: var(--muted); }
  .lanes circle { fill: var(--tone); }
  table { font-size: var(--text-label); margin-bottom: 12px; }
  th, td { padding: 7px 4px; text-align: right; background: none; font-weight: 450; }
  th:first-child { text-align: left; }
  .chosen :is(th, td) { color: var(--blue); font-weight: 600; }
  @media (prefers-reduced-motion: no-preference) {
    .complete .bin > div { transition: height var(--dur-medium) var(--ease-out); }
    .track i { transition: left var(--dur-medium) var(--ease-out), width var(--dur-medium) var(--ease-out); }
    summary :global(svg) { transition: transform var(--dur-short) var(--ease-out); }
  }
  @container (max-width: 480px) {
    .stage :global([data-slot="tabs-tab"]) { font-size: var(--text-caption); padding-inline: 2px; }
    .metrics b { font-size: 1.45rem; }
    .metrics span, .heading, .wait { font-size: var(--text-caption); }
    .bars { height: 124px; }
    .readout { min-height: 3em; }
    .transport, .transport :global([data-slot="playback"]) { gap: 8px; }
    .wait { gap: 8px; }
    .waits p { min-height: 2.8em; }
    .controls { grid-template-columns: 1fr; gap: 8px; }
    table, thead th { font-size: var(--text-caption); }
    th, td { padding-inline: 2px; }
  }
  @media (scripting: none), print {
    .stage :global([data-slot="tabs-list"]), .transport, .settings { display: none; }
    .static { display: block; }
    .bars { cursor: auto; }
  }
</style>
