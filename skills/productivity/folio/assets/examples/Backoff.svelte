<script lang="ts">
  import PauseIcon from "@lucide/svelte/icons/pause";
  import PlayIcon from "@lucide/svelte/icons/play";
  import RotateCcwIcon from "@lucide/svelte/icons/rotate-ccw";
  import ShuffleIcon from "@lucide/svelte/icons/shuffle";
  import SkipForwardIcon from "@lucide/svelte/icons/skip-forward";
  import { Button } from "$ui/button";
  import { Slider } from "$ui/slider";

  export type Strategy = "fixed" | "exponential" | "equal" | "full";

  interface Attempt {
    client: number;
    attempt: number;
    t: number;
    bucket: number;
    outcome: "ok" | "outage" | "overload";
  }

  interface ClientRun {
    id: number;
    attempts: Attempt[];
    recoveredAt: number | null;
    exhausted: boolean;
  }

  interface Bucket {
    index: number;
    start: number;
    end: number;
    ok: number;
    outage: number;
    overload: number;
    total: number;
  }

  interface SimResult {
    runs: ClientRun[];
    attempts: Attempt[];
    buckets: Bucket[];
    peakLoad: number;
    maxBucketTotal: number;
    overloadDrops: number;
    recovered: number;
    totalRequests: number;
    p95Recovery: number | null;
  }

  const T_MAX = 16;
  const BUCKET_DT = 0.5;
  const BUCKET_COUNT = Math.round(T_MAX / BUCKET_DT);
  const MAX_RETRIES = 5;
  const CAP_WAIT = 12;

  const STRATEGIES: { id: Strategy; label: string; formula: string; summary: string }[] = [
    {
      id: "fixed",
      label: "Fixed",
      formula: "wait = base",
      summary: "Every client retries on the same interval, hammering the server in synchronized waves.",
    },
    {
      id: "exponential",
      label: "Exp · no jitter",
      formula: "wait = min(cap, base × 2ⁿ)",
      summary: "Gaps double each attempt, yet all clients stay locked in step and breach capacity together.",
    },
    {
      id: "equal",
      label: "Exp · equal jitter",
      formula: "w = min(cap, base × 2ⁿ); wait = w/2 + rand(0, w/2)",
      summary: "Keeps half the exponential wait and randomizes the rest, cutting peak spikes sharply.",
    },
    {
      id: "full",
      label: "Exp · full jitter",
      formula: "wait = rand(0, min(cap, base × 2ⁿ))",
      summary: "Spreads retries across the full exponential window so load stays under capacity.",
    },
  ];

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

  function simulate(
    strategy: Strategy,
    clientCount: number,
    base: number,
    outage: number,
    capacity: number,
    seed: number,
  ): SimResult {
    const rand = mulberry32(seed * 2654435761 + strategy.length * 97);
    const buckets: Bucket[] = Array.from({ length: BUCKET_COUNT }, (_, i) => ({
      index: i,
      start: i * BUCKET_DT,
      end: (i + 1) * BUCKET_DT,
      ok: 0,
      outage: 0,
      overload: 0,
      total: 0,
    }));

    const runs: ClientRun[] = Array.from({ length: clientCount }, (_, id) => ({
      id,
      attempts: [],
      recoveredAt: null,
      exhausted: false,
    }));

    // Priority queue of pending arrivals, processed chronologically so server capacity overload is real.
    const queue: { client: number; attempt: number; t: number }[] = Array.from({ length: clientCount }, (_, client) => ({
      client,
      attempt: 0,
      t: (client / Math.max(1, clientCount)) * 0.06,
    }));

    const allAttempts: Attempt[] = [];
    const acceptedInBucket = new Int32Array(BUCKET_COUNT);

    while (queue.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < queue.length; i++) {
        if (queue[i].t < queue[bestIdx].t) bestIdx = i;
      }
      const ev = queue.splice(bestIdx, 1)[0];
      if (ev.t >= T_MAX) continue;

      const b = Math.min(BUCKET_COUNT - 1, Math.floor(ev.t / BUCKET_DT));
      let outcome: Attempt["outcome"];
      if (ev.t < outage) {
        outcome = "outage";
        buckets[b].outage += 1;
      } else if (acceptedInBucket[b] >= capacity) {
        outcome = "overload";
        buckets[b].overload += 1;
      } else {
        outcome = "ok";
        acceptedInBucket[b] += 1;
        buckets[b].ok += 1;
      }
      buckets[b].total += 1;

      const record: Attempt = {
        client: ev.client,
        attempt: ev.attempt,
        t: ev.t,
        bucket: b,
        outcome,
      };
      allAttempts.push(record);
      const run = runs[ev.client];
      run.attempts.push(record);

      if (outcome === "ok") {
        run.recoveredAt = ev.t;
      } else if (ev.attempt < MAX_RETRIES) {
        const exp = Math.min(CAP_WAIT, base * 2 ** ev.attempt);
        let wait: number;
        if (strategy === "fixed") wait = base;
        else if (strategy === "exponential") wait = exp;
        else if (strategy === "equal") wait = exp / 2 + rand() * (exp / 2);
        else wait = Math.max(0.08, rand() * exp);

        const nextT = ev.t + wait;
        if (nextT < T_MAX) {
          queue.push({ client: ev.client, attempt: ev.attempt + 1, t: nextT });
        }
      } else {
        run.exhausted = true;
      }
    }

    // Post-outage peak load (while the server is serving): the metric that determines overload drops.
    const postOutageBuckets = buckets.filter((b) => b.end > outage);
    const peakLoad = postOutageBuckets.reduce((m, b) => Math.max(m, b.total), 0);
    const maxBucketTotal = buckets.reduce((m, b) => Math.max(m, b.total), 0);
    const overloadDrops = buckets.reduce((s, b) => s + b.overload, 0);
    const recoveredTimes = runs
      .map((r) => r.recoveredAt)
      .filter((t): t is number => t !== null)
      .sort((a, b) => a - b);
    const p95Recovery =
      recoveredTimes.length > 0 ? recoveredTimes[Math.min(recoveredTimes.length - 1, Math.floor(recoveredTimes.length * 0.95))] : null;

    return {
      runs,
      attempts: allAttempts,
      buckets,
      peakLoad,
      maxBucketTotal,
      overloadDrops,
      recovered: recoveredTimes.length,
      totalRequests: allAttempts.length,
      p95Recovery,
    };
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
  let hoveredBucket = $state<number | null>(null);
  let playing = $state(false);
  let cursor = $state(T_MAX);
  let dragging = $state(false);
  let svgEl: SVGSVGElement | undefined = $state();

  const sim = $derived(simulate(strategy, clients, base, outage, capacity, seed));
  const comparison = $derived(
    STRATEGIES.map((s) => ({
      ...s,
      result: simulate(s.id, clients, base, outage, capacity, seed),
    })),
  );
  const activeStrategy = $derived(STRATEGIES.find((s) => s.id === strategy) ?? STRATEGIES[1]);

  // SVG geometry. The SVG is drawn 1:1 with its box (W is the measured width), so its 12px labels render at 12px on a
  // phone too. The two header rows (band title, outage or legend) are HTML above the SVG: they wrap on a narrow
  // screen, and the bands below start under their measured height. 680 and 20 are the server render's guesses.
  let chartW = $state(0);
  let head1H = $state(0);
  let head2H = $state(0);
  const W = $derived(chartW || 680);
  const narrow = $derived(W < 520);
  const PLOT_L = 32; // room for three mono digits ("c24") from x = 0, the panel line
  const PLOT_R = $derived(W - 12); // half the "16s" tick label
  const PLOT_W = $derived(PLOT_R - PLOT_L);
  const HIST_T = $derived((head1H || 20) + 8);
  const HIST_H = 104;
  const HIST_B = $derived(HIST_T + HIST_H);
  const AXIS_Y = $derived(HIST_B + 16);
  const HEAD2_T = $derived(AXIS_Y + 10);
  const LANE_T = $derived(HEAD2_T + (head2H || 20) + 8);
  const LANE_H = 192;
  const LANE_B = $derived(LANE_T + LANE_H);
  const H = $derived(LANE_B + 8);
  const ticks = $derived(narrow ? [0, 4, 8, 12, 16] : [0, 2, 4, 6, 8, 10, 12, 14, 16]);

  const xOf = (t: number) => PLOT_L + (t / T_MAX) * PLOT_W;
  const yScaleMax = $derived(Math.max(capacity + 2, sim.maxBucketTotal, 10));
  const histY = (val: number) => HIST_B - (val / yScaleMax) * HIST_H;
  const capY = $derived(histY(capacity));
  // The capacity label sits above its line, or below it when the line runs close under the band's top.
  const capBoxY = $derived(capY - 22 < HIST_T ? capY + 4 : capY - 22);
  const laneY = (idx: number) => LANE_T + ((idx + 0.5) / Math.max(1, clients)) * LANE_H;

  // Live metrics up to the playhead cursor (equals full sim when cursor === T_MAX).
  const isScrubbing = $derived(playing || cursor < T_MAX - 0.01);
  const liveRecovered = $derived(sim.runs.filter((r) => r.recoveredAt !== null && r.recoveredAt <= cursor).length);
  const liveOverload = $derived(sim.attempts.filter((a) => a.outcome === "overload" && a.t <= cursor).length);
  const liveRequests = $derived(sim.attempts.filter((a) => a.t <= cursor).length);

  const inspectedBucket = $derived(hoveredBucket !== null ? sim.buckets[hoveredBucket] : null);

  $effect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const speed = 2.6; // simulation seconds per real second (~6s full sweep)
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cursor = Math.min(T_MAX, cursor + dt * speed);
      if (cursor >= T_MAX) {
        playing = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  function togglePlay() {
    if (playing) {
      playing = false;
    } else {
      if (cursor >= T_MAX - 0.05) cursor = 0;
      playing = true;
    }
  }

  function resetAll() {
    playing = false;
    cursor = T_MAX;
    strategy = "exponential";
    clients = 20;
    base = 1;
    outage = 2;
    capacity = 6;
    seed = 7;
    hoveredBucket = null;
  }

  function scrubFromClientX(clientX: number) {
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const t = Math.max(0, Math.min(T_MAX, ((svgX - PLOT_L) / PLOT_W) * T_MAX));
    cursor = t;
    const b = Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(t / BUCKET_DT)));
    hoveredBucket = b;
  }

  function onPointerDown(e: PointerEvent) {
    if (!svgEl) return;
    playing = false;
    dragging = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  }

  function onPointerMove(e: PointerEvent) {
    if (dragging) {
      scrubFromClientX(e.clientX);
      return;
    }
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    if (svgX >= PLOT_L && svgX <= PLOT_R) {
      hoveredBucket = Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(((svgX - PLOT_L) / PLOT_W) * BUCKET_COUNT)));
    } else {
      hoveredBucket = null;
    }
  }

  function onPointerUp() {
    dragging = false;
  }

  const isDefault = $derived(
    strategy === "exponential" && clients === 20 && base === 1 && outage === 2 && capacity === 6 && seed === 7 && cursor >= T_MAX - 0.01,
  );
</script>

<div class="my-6 overflow-hidden rounded-[var(--radius)] border border-border bg-card">
  <!-- Single strategy switcher with live comparison metrics -->
  <div class="grid grid-cols-2 border-b border-border sm:grid-cols-4" role="tablist" aria-label="Retry strategy">
    {#each comparison as item, i (item.id)}
      {@const active = item.id === strategy}
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onclick={() => (strategy = item.id)}
        class="relative cursor-pointer px-panel py-3 text-left transition-colors hover:bg-accent {i > 0 ? 'border-l border-border' : ''} {i >= 2 ? 'border-t border-border sm:border-t-0' : ''} {active ? 'bg-house-blue-bg/60' : 'bg-card'}"
      >
        {#if active}
          <span class="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-primary"></span>
        {/if}
        <div class="flex items-center justify-between gap-1.5">
          <span class="truncate text-xs font-semibold {active ? 'text-primary' : 'text-foreground'}">{item.label}</span>
          <span class="shrink-0 font-mono text-xs font-semibold tabular-nums {item.result.overloadDrops > 0 ? 'text-danger' : 'text-success'}">
            {item.result.overloadDrops} {item.result.overloadDrops === 1 ? "drop" : "drops"}
          </span>
        </div>
        <div class="mt-1 flex items-center justify-between font-mono text-xs text-muted-foreground tabular-nums">
          <span>peak {item.result.peakLoad}/{capacity}</span>
          <span>{item.result.p95Recovery !== null ? `p95 ${item.result.p95Recovery.toFixed(1)}s` : `${item.result.recovered}/${clients} ok`}</span>
        </div>
      </button>
    {/each}
  </div>

  <!-- Strategy context: formula + one-line takeaway (fixed height, zero layout shift) -->
  <div class="border-b border-border bg-code-bg px-panel py-3">
    <div class="font-mono text-xs font-semibold text-foreground">{activeStrategy.formula}</div>
    <p class="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{activeStrategy.summary}</p>
  </div>

  <!-- Playback transport & live playhead telemetry (fixed-width items so clicking Simulate never shifts layout) -->
  <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-panel py-2.5">
    <div class="flex items-center gap-1.5">
      <Button size="sm" variant={playing ? "secondary" : "default"} class="w-[6.25rem]" onclick={togglePlay}>
        {#if playing}
          <PauseIcon class="size-3.5" />
          Pause
        {:else}
          <PlayIcon class="size-3.5" />
          {cursor < T_MAX - 0.05 && cursor > 0 ? "Resume" : "Simulate"}
        {/if}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onclick={() => {
          playing = false;
          cursor = T_MAX;
        }}
        disabled={!isScrubbing}
        title="Jump to full 16s timeline"
      >
        <SkipForwardIcon class="size-3.5" />
        Full
      </Button>
      <Button
        size="sm"
        variant="outline"
        onclick={() => (seed += 1)}
        disabled={strategy === "fixed" || strategy === "exponential"}
        title="Re-roll random jitter"
      >
        <ShuffleIcon class="size-3.5" />
        Re-roll
      </Button>
      <Button size="icon-sm" variant="ghost" onclick={resetAll} disabled={isDefault} aria-label="Reset simulation">
        <RotateCcwIcon class="size-3.5" />
      </Button>
    </div>

    <div class="flex items-center gap-4 text-xs tabular-nums">
      <div class="flex items-baseline gap-1.5">
        <span class="text-xs text-muted-foreground">Time</span>
        <span class="inline-block w-[3.1rem] text-right font-mono font-semibold {isScrubbing ? 'text-primary' : 'text-foreground'}">
          {cursor.toFixed(1)}s
        </span>
      </div>
      <div class="h-3.5 w-px bg-border"></div>
      <div class="flex items-baseline gap-1.5">
        <span class="text-xs text-muted-foreground">Drops</span>
        <span class="inline-block w-[1.75rem] text-right font-mono font-semibold {(isScrubbing ? liveOverload : sim.overloadDrops) > 0 ? 'text-danger' : 'text-success'}">
          {isScrubbing ? liveOverload : sim.overloadDrops}
        </span>
      </div>
      <div class="h-3.5 w-px bg-border"></div>
      <div class="flex items-baseline gap-1.5">
        <span class="text-xs text-muted-foreground">Recovered</span>
        <span class="inline-block w-[3.25rem] text-right font-mono font-semibold {(isScrubbing ? liveRecovered : sim.recovered) === clients ? 'text-success' : 'text-warning'}">
          {isScrubbing ? liveRecovered : sim.recovered}<span class="font-normal text-muted-foreground">/{clients}</span>
        </span>
      </div>
    </div>
  </div>

  <!-- Main SVG Visualization: Histogram + 20-client Swimlanes -->
  <div class="px-panel pt-3 pb-2">
    <div class="relative" bind:clientWidth={chartW}>
    <div class="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-baseline justify-between gap-x-4 text-xs leading-5" bind:clientHeight={head1H}>
      <span class="font-semibold text-muted-foreground">Server load (requests per 0.5 s)</span>
      <span class="font-mono font-semibold text-danger tabular-nums">outage: 0–{outage.toFixed(1)}s</span>
    </div>
    <div class="pointer-events-none absolute inset-x-0 flex flex-wrap items-baseline justify-between gap-x-4 text-xs leading-5 text-muted-foreground" style:top="{HEAD2_T}px" bind:clientHeight={head2H}>
      <span class="font-semibold">Client swimlanes ({clients} clients)</span>
      <span class="flex flex-wrap gap-x-3">
        <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full bg-success"></span>200 OK</span>
        <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full bg-warning"></span>503 Outage</span>
        <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full bg-danger"></span>503 Overload</span>
      </span>
    </div>
    <svg
      bind:this={svgEl}
      viewBox="0 0 {W} {H}"
      class="block w-full touch-none select-none"
      role="img"
      aria-label="Retry timeline showing server load histogram and per-client retry attempts across 16 seconds"
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
      onpointerup={onPointerUp}
      onpointerleave={() => {
        if (!dragging) hoveredBucket = null;
      }}
    >
      <!-- Outage shaded band across both histogram and swimlanes -->
      <rect
        x={PLOT_L}
        y={HIST_T}
        width={xOf(outage) - PLOT_L}
        height={LANE_B - HIST_T}
        fill="var(--red-bg)"
        opacity="0.65"
        rx="4"
      />
      <line
        x1={xOf(outage)}
        y1={HIST_T}
        x2={xOf(outage)}
        y2={LANE_B}
        stroke="var(--red)"
        stroke-width="1"
        stroke-dasharray="3 3"
        opacity="0.65"
      />

      <!-- Vertical time gridlines every 2s, labelled every 2s (every 4s on a phone) -->
      {#each [0, 2, 4, 6, 8, 10, 12, 14, 16] as sec (sec)}
        <line x1={xOf(sec)} y1={HIST_T} x2={xOf(sec)} y2={HIST_B} stroke="var(--line)" stroke-width="0.75" opacity="0.65" />
        <line x1={xOf(sec)} y1={LANE_T} x2={xOf(sec)} y2={LANE_B} stroke="var(--line)" stroke-width="0.75" opacity="0.5" />
      {/each}
      {#each ticks as sec (sec)}
        <text x={xOf(sec)} y={AXIS_Y} text-anchor="middle" fill="var(--muted)" font-size="12" font-family="var(--mono)">{sec}s</text>
      {/each}

      <!-- Hovered bucket highlight column -->
      {#if hoveredBucket !== null}
        {@const b = sim.buckets[hoveredBucket]}
        <rect
          x={xOf(b.start)}
          y={HIST_T}
          width={PLOT_W / BUCKET_COUNT}
          height={LANE_B - HIST_T}
          fill="var(--tint)"
        />
      {/if}

      <!-- Band 1 y-axis: labels start at x = 0, on the panel line; a label the capacity label would touch is left out -->
      {#if capY - HIST_T >= 14}
        <text x="0" y={HIST_T + 4} fill="var(--muted)" font-size="12" font-family="var(--mono)">{yScaleMax}</text>
      {/if}
      {#if HIST_B - capY >= 14}
        <text x="0" y={HIST_B + 4} fill="var(--muted)" font-size="12" font-family="var(--mono)">0</text>
      {/if}
      <line x1={PLOT_L} y1={HIST_B} x2={PLOT_R} y2={HIST_B} stroke="var(--line)" stroke-width="1" />

      <!-- Histogram stacked bars: ok (green), outage (amber), overload (red) -->
      {#each sim.buckets as b (b.index)}
        {@const bw = PLOT_W / BUCKET_COUNT - 3}
        {@const bx = xOf(b.start) + 1.5}
        {@const future = isScrubbing && b.start > cursor}
        {@const okH = (b.ok / yScaleMax) * HIST_H}
        {@const outH = (b.outage / yScaleMax) * HIST_H}
        {@const overH = (b.overload / yScaleMax) * HIST_H}
        <g opacity={future ? 0.2 : 1}>
          {#if b.ok > 0}
            <rect x={bx} y={HIST_B - okH} width={bw} height={okH} fill="var(--green)" rx="1.5" />
          {/if}
          {#if b.outage > 0}
            <rect x={bx} y={HIST_B - okH - outH} width={bw} height={outH} fill="var(--amber)" rx="1.5" />
          {/if}
          {#if b.overload > 0}
            <rect x={bx} y={HIST_B - okH - outH - overH} width={bw} height={overH} fill="var(--red)" rx="1.5" />
          {/if}
        </g>
      {/each}

      <!-- Server capacity line -->
      <line
        x1={PLOT_L}
        y1={capY}
        x2={PLOT_R}
        y2={capY}
        stroke="var(--ink-2)"
        stroke-width="1"
        stroke-dasharray="4 3"
        opacity="0.7"
      />
      <text x="0" y={capY + 4} fill="var(--ink-2)" font-size="12" font-weight="600" font-family="var(--mono)">{capacity}</text>
      <rect x={PLOT_R - 88} y={capBoxY} width="88" height="18" rx="4" fill="var(--paper)" stroke="var(--line)" stroke-width="0.75" />
      <text x={PLOT_R - 44} y={capBoxY + 13} text-anchor="middle" fill="var(--ink-2)" font-size="12" font-weight="600" font-family="var(--mono)">
        cap {capacity}/0.5s
      </text>

      <!-- Client tracks + attempt markers -->
      {#each sim.runs as run (run.id)}
        {@const y = laneY(run.id)}
        {@const lastT = run.attempts[run.attempts.length - 1]?.t ?? 0}
        {#if run.id === 0 || run.id === clients - 1 || (run.id + 1) % 5 === 0}
          <text x="0" y={y + 4} fill="var(--muted)" font-size="12" font-family="var(--mono)">c{String(run.id + 1).padStart(2, "0")}</text>
        {/if}

        <!-- Track guide -->
        <line x1={PLOT_L} y1={y} x2={PLOT_R} y2={y} stroke="var(--line)" stroke-width="0.5" opacity="0.45" />

        <!-- Active retry lifespan line -->
        {@const endX = xOf(isScrubbing ? Math.min(lastT, cursor) : lastT)}
        <line
          x1={PLOT_L}
          y1={y}
          x2={endX}
          y2={y}
          stroke={run.recoveredAt !== null && (!isScrubbing || run.recoveredAt <= cursor) ? "var(--green)" : "var(--muted)"}
          stroke-width="1.25"
          opacity="0.45"
        />

        <!-- Attempt dots -->
        {#each run.attempts as att (att.attempt)}
          {@const cx = xOf(att.t)}
          {@const future = isScrubbing && att.t > cursor}
          {@const age = cursor - att.t}
          {@const pulsing = playing && age >= 0 && age < 0.45}
          {@const fill = att.outcome === "ok" ? "var(--green)" : att.outcome === "outage" ? "var(--amber)" : "var(--red)"}
          {@const hot = hoveredBucket === att.bucket}

          {#if pulsing}
            <circle
              {cx}
              cy={y}
              r={4 + (age / 0.45) * 8}
              fill="none"
              stroke={fill}
              stroke-width="1.5"
              opacity={1 - age / 0.45}
            />
          {/if}

          <circle
            {cx}
            cy={y}
            r={hot ? 4.3 : att.outcome === "ok" ? 3.5 : 3.1}
            {fill}
            opacity={future ? 0.16 : 1}
          />
        {/each}
      {/each}

      <!-- Playhead cursor -->
      {#if isScrubbing}
        {@const px = xOf(cursor)}
        <line x1={px} y1={HIST_T} x2={px} y2={LANE_B} stroke="var(--blue)" stroke-width="1.5" />
        <polygon points="{px - 5},{HIST_T - 2} {px + 5},{HIST_T - 2} {px},{HIST_T + 5}" fill="var(--blue)" />
      {/if}
    </svg>
    </div>

    <!-- Bucket inspector readout -->
    <div class="mt-1 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      {#if inspectedBucket}
        <div class="flex flex-wrap items-center gap-3 font-mono tabular-nums">
          <span class="font-semibold text-foreground">
            {inspectedBucket.start.toFixed(1)}–{inspectedBucket.end.toFixed(1)}s
          </span>
          <span>{inspectedBucket.total} reqs</span>
          {#if inspectedBucket.ok > 0}
            <span class="text-success">{inspectedBucket.ok} ok</span>
          {/if}
          {#if inspectedBucket.outage > 0}
            <span class="text-warning">{inspectedBucket.outage} outage</span>
          {/if}
          {#if inspectedBucket.overload > 0}
            <span class="text-danger">{inspectedBucket.overload} overload</span>
          {/if}
        </div>
      {:else}
        <span>Click or drag anywhere on the chart to scrub time, or hover a bar to inspect load.</span>
      {/if}
      <span class="font-mono text-xs tabular-nums">
        p95 recovery: {sim.p95Recovery !== null ? `${sim.p95Recovery.toFixed(1)}s` : "incomplete"}
      </span>
    </div>
  </div>

  <!-- Parameter sliders -->
  <div class="grid gap-x-6 gap-y-4 border-t border-border bg-code-bg px-panel py-4 sm:grid-cols-2">
    <div class="space-y-2">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Clients</span>
        <span class="font-mono font-semibold text-foreground tabular-nums">{clients}</span>
      </div>
      <Slider type="single" bind:value={clients} min={8} max={24} step={2} aria-label="Clients" />
    </div>

    <div class="space-y-2">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Server capacity</span>
        <span class="font-mono font-semibold text-foreground tabular-nums">{capacity} req / 0.5s</span>
      </div>
      <Slider type="single" bind:value={capacity} min={2} max={12} step={1} aria-label="Server capacity" />
    </div>

    <div class="space-y-2">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Outage duration</span>
        <span class="font-mono font-semibold text-foreground tabular-nums">{outage.toFixed(1)} s</span>
      </div>
      <Slider type="single" bind:value={outage} min={0.5} max={4.5} step={0.5} aria-label="Outage duration" />
    </div>

    <div class="space-y-2">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Base wait</span>
        <span class="font-mono font-semibold text-foreground tabular-nums">{base.toFixed(1)} s</span>
      </div>
      <Slider type="single" bind:value={base} min={0.5} max={2.0} step={0.25} aria-label="Base wait" />
    </div>
  </div>
</div>
