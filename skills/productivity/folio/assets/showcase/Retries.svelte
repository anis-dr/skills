<script lang="ts">
  import { onMount } from "svelte";

  const phones = 20;
  const capacity = 6;
  const outage = 2;
  const bin = 0.5;
  const duration = 8;
  const columns = duration / bin;

  // Match the original Folio simulator's full-jitter run (seed 7, Mulberry32).
  function simulate(jitter: boolean) {
    let seed = (7 * 2654435761 + "full".length * 97) >>> 0;
    function random() {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    // Stop following a phone once it reaches the recovered server, even if rejected.
    const queue = Array.from({ length: phones }, (_, id) => ({ time: id * 0.003, retry: 0 }));
    const heights = Array<number>(columns).fill(0);
    const dots: { time: number; column: number; row: number; rejected: boolean }[] = [];
    while (queue.length) {
      queue.sort((a, b) => a.time - b.time);
      const { time, retry } = queue.shift()!;
      if (time < outage) {
        if (retry >= 5) continue;
        const limit = Math.min(12, 2 ** retry);
        const wait = jitter ? Math.max(0.08, random() * limit) : limit;
        queue.push({ time: time + wait, retry: retry + 1 });
        continue;
      }
      const column = Math.floor((time - outage) / bin);
      const row = heights[column]++;
      dots.push({ time: Math.round((time - outage) * 1e6) / 1e6, column, row, rejected: row >= capacity });
    }
    return { jitter, dots, peak: Math.max(...heights) };
  }

  const charts = [simulate(false), simulate(true)];
  let elapsed = $state(duration);
  let playing = $state(false);
  let ready = $state(false);
  let frame = 0;

  onMount(() => {
    ready = true;
    return () => cancelAnimationFrame(frame);
  });

  function pause() {
    cancelAnimationFrame(frame);
    playing = false;
  }

  function toggle() {
    if (playing) return pause();
    if (elapsed >= duration) elapsed = 0;
    const start = elapsed;
    const origin = performance.now() - start * 1000;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    playing = true;
    function tick(now: number) {
      const time = Math.max(0, (now - origin) / 1000);
      const next = reduced ? Math.floor(time / bin) * bin : Math.floor(time * 100) / 100;
      elapsed = Math.min(duration, Math.max(start, next));
      if (elapsed < duration) frame = requestAnimationFrame(tick);
      else pause();
    }
    frame = requestAnimationFrame(tick);
  }

  function seek(event: Event) {
    pause();
    elapsed = (event.currentTarget as HTMLInputElement).valueAsNumber;
  }

  const counts = $derived(charts.map(chart => {
    const arrivals = chart.dots.filter(dot => dot.time <= elapsed);
    const failed = arrivals.filter(dot => dot.rejected).length;
    return { arrived: arrivals.length, failed };
  }));
  const progress = $derived(counts.map(({ arrived, failed }) =>
    arrived + " of " + phones + " arrived, " + failed + " rejected."
  ));
  const action = $derived(playing ? "Pause" : elapsed >= duration ? "Replay" : "Play");
</script>

<figure>
  <div class="stage">
    <div class="plots">
      {#each charts as chart, i}
        {@const { arrived, failed } = counts[i]}
        {@const complete = arrived === phones}
        <div class="plot">
          <h3>{chart.jitter ? "With jitter" : "Without jitter"}</h3>
          <div class="method">{chart.jitter ? "Each phone picks its own delay" : "Every phone waits the same time"}</div>
          <div class="matrix" role="img" aria-label={chart.jitter
            ? "With jitter, the busiest half second has 4 requests. The server accepts all 20."
            : "Without jitter, all 20 requests arrive in one half second. The server accepts 6 and rejects 14."}>
            <div class="grid"></div>
            <div class="limit"><span>Limit of 6</span></div>
            {#if elapsed < duration}
              <div class="needle" style:left={elapsed / duration * 100 + "%"}></div>
            {/if}
            {#each chart.dots as dot}
              <span
                class="dot"
                class:rejected={dot.rejected}
                class:pending={dot.time > elapsed}
                style:left={(dot.column + .5) * 100 / columns + "%"}
                style:bottom={(dot.row + .5) * 100 / phones + "%"}
              ></span>
            {/each}
            <div class="result" class:over={failed > 0} class:waiting={!complete}>
              {#if complete}
                <strong>{failed || "All 20"} <span class="outcome">{failed ? "rejected" : "accepted"}</span></strong>
                <span class="detail">Peak of {chart.peak} in half a second</span>
              {:else}
                <strong>{arrived} of {phones}</strong>
                <span class="detail">requests so far</span>
              {/if}
            </div>
            <div class="ticks">
              {#each [0, 2, 4, 6, 8] as second}
                <span>{second}s</span>
              {/each}
            </div>
          </div>
        </div>
      {/each}
    </div>
    <div class="transport" class:ready>
      <button type="button" onclick={toggle} aria-label={action + " simulation"}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
          {#if playing}
            <path fill="currentColor" d="M4.3 3.7Q4.3 2.7 5.3 2.7H7Q8 2.7 8 3.7V16.3Q8 17.3 7 17.3H5.3Q4.3 17.3 4.3 16.3ZM12 3.7Q12 2.7 13 2.7H14.7Q15.7 2.7 15.7 3.7V16.3Q15.7 17.3 14.7 17.3H13Q12 17.3 12 16.3Z"/>
          {:else if elapsed >= duration}
            <path d="M3.2 8A7 7 0 1 1 4 13.55M3.2 3.3v4.8H8" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
          {:else}
            <path fill="currentColor" d="M5 3.85c0-1.1.92-1.57 1.85-1.03l10.1 6.15c.88.54.88 1.52 0 2.06l-10.1 6.15C5.92 17.72 5 17.25 5 16.15Z"/>
          {/if}
        </svg>
        {action}
      </button>
      <input
        type="range" min="0" max={duration} step=".01" value={elapsed}
        aria-label="Time since recovery"
        aria-valuetext={elapsed.toFixed(2) + " seconds since recovery. Without jitter, " + progress[0] + " With jitter, " + progress[1]}
        style:--progress={elapsed / duration * 100 + "%"}
        oninput={seek}
        onpointerdown={pause}
      />
      <span class="clock">{elapsed.toFixed(2)}s</span>
    </div>
  </div>
  <figcaption>Each dot marks a phone’s first retry after the server comes back. In each half-second column, the server accepts the first six requests and rejects the rest.</figcaption>
</figure>

<style>
  figure {
    --sheet: light-dark(#f8f9fb, #1a1c20);
    --quiet: light-dark(#646871, #adb2bc);
    --detail: light-dark(#43464e, #d2d5dc);
    --accept: light-dark(#1469fa, #76b0ff);
    --reject: light-dark(#fa5939, #ff866b);
    --success-ink: light-dark(#215bc6, #89b3ff);
    --fail-ink: light-dark(#c53f20, #ff9375);
    --hairline: light-dark(#dcdee4, #373a40);
    --pitch: 12px;
    --size: 10px;
    margin: clamp(32px, 4.8vw, 46px) auto 0;
    padding: 0;
    border: 0;
    overflow: visible;
    background: transparent;
    font-variant-numeric: tabular-nums;
  }
  .stage {
    padding: 30px 34px 0;
    border-radius: 22px;
    background: var(--sheet);
    box-shadow: inset 0 0 0 1px light-dark(#191f3210, #fbfcff0d);
  }
  .plots {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(30px, 6vw, 64px);
    padding-bottom: 48px;
  }
  .plot { display: flex; flex-direction: column; }
  h3 { font-size: 19px; font-weight: 600; letter-spacing: -.024em; line-height: 1.25; margin: 0; }
  .method { margin-top: 4px; padding-bottom: 24px; font-size: 14px; color: var(--quiet); letter-spacing: -.01em; line-height: 1.35; }
  .matrix { height: calc(20 * var(--pitch)); position: relative; margin-top: auto; }
  .grid, .limit, .ticks, .result, .dot, .needle { position: absolute; }
  .grid {
    inset: 0;
    mask-image: linear-gradient(to bottom, #0005, #0003 35%, #0005 65%, #000a 70%, #000c);
    background: radial-gradient(circle at center, light-dark(#191f3426, #f6f7ff29) .83px, transparent 1.26px) 0 0 / 6.25% var(--pitch);
  }
  .limit {
    inset: 70% 0 0;
    background: linear-gradient(to bottom, light-dark(#1253dd08, #619fff0a), transparent);
  }
  .limit::after {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 1px;
    opacity: .84;
    background: repeating-linear-gradient(to right, var(--quiet) 0 4px, transparent 4px 8px);
  }
  .limit span {
    position: absolute;
    right: 0;
    bottom: calc(100% + 6px);
    padding: 1px 0 0 7px;
    background-color: var(--sheet);
    color: var(--quiet);
    font-size: 12px;
    line-height: 1.3;
    font-weight: 490;
  }
  .dot {
    width: var(--size);
    height: var(--size);
    transform: translate(-50%, 50%);
    border-radius: 50%;
    background: linear-gradient(#ffffff17, #0002) var(--accept);
    box-shadow: inset 0 -1px 2px #0001, 0 1px 2px #17337d0d;
  }
  .rejected { background-color: var(--reject); }
  .pending { opacity: 0; }
  .needle {
    top: -2px;
    bottom: 0;
    width: 1px;
    background: linear-gradient(to top, light-dark(#4d536594, #dce5ff85) 0%, transparent 58%);
  }
  .needle::before {
    content: "";
    position: absolute;
    bottom: -7px;
    left: -2px;
    z-index: 1;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: var(--detail);
  }
  .result {
    top: 17%;
    left: 31.25%;
    padding-block: 3px;
    color: var(--success-ink);
    line-height: 1.45;
    letter-spacing: -.01em;
    font-size: 14px;
  }
  .result.over { color: var(--fail-ink); }
  .result.waiting { color: var(--detail); }
  .result strong {
    display: block;
    font-weight: 560;
    font-size: 23px;
    letter-spacing: -.032em;
    line-height: 1.32;
    margin-bottom: 2px;
  }
  .result .detail { color: var(--quiet); }
  .ticks {
    display: flex;
    justify-content: space-between;
    width: 100%;
    top: calc(100% + 4px);
    padding-top: 7px;
    border-top: 1px solid light-dark(#bcc0c8, #50545b);
    color: var(--quiet);
    font-size: 12px;
    line-height: 1.4;
  }
  .ticks span { width: 0; display: flex; justify-content: center; }
  .ticks span:first-child { justify-content: flex-start; }
  .ticks span:last-child { justify-content: flex-end; }
  .transport {
    display: flex;
    align-items: center;
    gap: 21px;
    height: 64px;
    border-top: 1px solid var(--hairline);
    color: var(--detail);
    font-size: 14px;
  }
  .transport:not(.ready) { visibility: hidden; }
  button {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    width: 77px;
    height: 44px;
    padding: 0;
    cursor: pointer;
    font-weight: 540;
    letter-spacing: -.01em;
    color: var(--ink);
  }
  button svg { flex: none; }
  @media (hover: hover) {
    button:hover { color: var(--success-ink); }
  }
  .clock { min-width: 42px; font-weight: 500; text-align: right; }
  input {
    --track: light-dark(#d7d9df,#4c5058);
    --fill: light-dark(#767b86,#a4a8b2);
    --bar: linear-gradient(to right, var(--fill) var(--progress), var(--track) var(--progress));
    -webkit-appearance: none;
    appearance: none;
    cursor: pointer;
    min-width: 0;
    height: 44px;
    margin: 0;
    flex: 1;
    background: transparent;
    touch-action: pan-y;
  }
  input::-webkit-slider-runnable-track {
    background: var(--bar);
    height: 3px;
    border-radius: 3px;
  }
  input::-moz-range-track { background: var(--bar); height: 3px; border-radius: 3px; }
  input::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    margin-top: -5.5px;
    border-radius: 50%;
    background: light-dark(white,#e5e7eb);
    box-shadow: 0 1px 4px #12162030, 0 0 0 .6px #1216202b;
  }
  input::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border: none;
    border-radius: 50%;
    background: light-dark(white,#e5e7eb);
    box-shadow: 0 1px 4px #12162030, 0 0 0 .6px #1216202b;
  }
  :is(button,input):focus-visible { outline: 2px solid var(--accept); outline-offset: 3px; border-radius: 4px; }
  figcaption {
    max-width: var(--measure);
    margin: 16px auto 0;
    font-size: 14px;
    letter-spacing: -.004em;
    line-height: 1.5;
    color: var(--quiet);
    text-wrap: pretty;
    text-align: left;
  }
  @media (prefers-reduced-motion: no-preference) {
    .dot:not(.pending) { transition: opacity .12s ease-out, transform .22s cubic-bezier(.22,.72,.25,1); }
    .pending { transform: translate(-50%, 50%) scale(.5); }
    button { transition: color .15s; }
  }
  @media (max-width: 795px) {
    .stage { padding: 24px 24px 0; }
    .plots { gap: 38px; }
    .result { left: 27.5%; }
    .result .detail { font-size: 13px; }
    .result strong { font-size: 19px; }
    .method { font-size: 13px; }
  }
  @media (max-width: 640px) {
    figure { --pitch: 9px; --size: 7px; }
    .stage { padding: 22px 20px 0; border-radius: 17px; }
    .plots { gap: 26px; padding-bottom: 42px; }
    h3 { font-size: 16px; }
    .method { text-wrap: balance; padding-bottom: 18px; }
    .result { left: 28%; font-size: 12px; line-height: 1.35; }
    .result strong { font-size: 16px; }
    .result .detail { display: block; max-width: 16ch; margin-top: 3px; font-size: 12px; text-wrap: balance; }
    .ticks, .limit span { font-size: 11px; }
    .transport { height: 56px; gap: 14px; }
    figcaption { font-size: 13.5px; margin-top: 13px; }
  }
  @media (max-width: 475px) {
    .stage { padding-inline: 15px; }
    .plots { gap: 21px; }
    .ticks span:nth-child(even) { display: none; }
    .result .detail { display: none; }
    .result strong { line-height: 1.25; }
    .result .outcome { display: block; }
    .result { left: 31.25%; top: 14%; }
  }
  @media (max-width: 374px) {
    figure { --pitch: 8px; --size: 6px; }
    .stage { margin-inline: -7px; }
    .plots { gap: 16px; }
    h3 { font-size: 15px; }
    .method { font-size: 12px; }
    .result strong { font-size: 15px; }
  }
  @media print, (scripting: none) {
    .transport { display: none; }
    .pending { opacity: 1; transform: translate(-50%, 50%); }
    .needle, .result.waiting { display: none; }
  }
</style>
