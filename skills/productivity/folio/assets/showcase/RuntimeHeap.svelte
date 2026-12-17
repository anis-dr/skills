<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const duration = 48;
  const windowSize = 18;
  let time = $state(duration);
  const sample = $derived(Math.floor(time));
  const live = $derived(8 + sample % 2);
  const waiting = $derived(Math.floor(sample % 16 / 2));
  const sweep = $derived(Math.max(0, 1 - (Math.ceil(time / 16) * 16 - time) / 2));
  const collecting = $derived(time > 0 && (sweep > 0 || time % 16 < .5));

  function latency(t: number, gc: boolean) {
    const base = 2.2 + .24 * Math.sin(7 * t) + .18 * Math.sin(19 * t) + .12 * Math.cos(t * 23);
    const distance = t - 16 * Math.round(t / 16);
    return gc && t > 8 ? base + (16 - base) * Math.exp(-3.8 * distance ** 2) : base;
  }

  // Both traces move past the same right edge. The pre-roll is a quiet baseline.
  function trace(gc: boolean) {
    return Array.from({ length: (windowSize + duration) * 12 + 1 }, (_, i) => {
      const t = i / 12 - windowSize;
      return (t * 16).toFixed(2) + "," + (80 - latency(t, gc) * 4.5).toFixed(2);
    }).join(" ");
  }
  const traces = [trace(false), trace(true)];
</script>

{#snippet heap(gc: boolean)}
  {@const deferred = gc ? waiting : 0}
  {@const value = latency(time, gc)}
  <div class="board">
    <div class="engraving">
      <span>RAM</span>
      {#if gc && collecting}<b>GC sweep</b>{:else if gc}<span>{deferred} pending</span>{:else}<span>Free on drop</span>{/if}
    </div>
    <div class="bank" aria-hidden="true">
      {#each Array(16) as _, i}
        {@const active = i === 8 + deferred && live === 9}
        <i class:live={i < 8 || active} class:waiting={i >= 8 && i < 8 + deferred}
          style:transform={active ? "scaleY(" + Math.min(1, (time - sample) * 3) + ")" : ""}></i>
      {/each}
      {#if gc && sweep > 0 && time > 0}
        <div class="sweep" style:left={50 + sweep * 50 + "%"}></div>
      {/if}
    </div>
    <div class="engraving">
      <span>p99</span><strong class:spiking={value > 4}>{Number(value.toFixed(1))} ms</strong>
    </div>
    <div class="scope" aria-hidden="true">
      <svg viewBox="0 0 288 80" preserveAspectRatio="none">
        <g transform={"translate(" + ((windowSize - time) * 16) + " 0)"}>
          <polyline points={traces[Number(gc)]} />
          {#if gc}
            <polyline class="peaks" points={traces[1]} />
          {/if}
        </g>
      </svg>
      <i class:spiking={value > 4} style:bottom={value * 4.5 / .8 + "%"}></i>
    </div>
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Simulated heap occupancy and request latency">
  <Compare compact labels={["Rust", "Go"]} readouts={[live + " blocks", live + waiting + " blocks"]}>
    {#snippet first()}{@render heap(false)}{/snippet}
    {#snippet second()}{@render heap(true)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay loop {duration} speed={3.6} step={1} bind:value={time} label="Heap sample" format={t => "Sample " + Math.floor(t)}/>
  {/snippet}
</Frame>

<style>
  .board { padding: 0 3px; }
  .bank {
    position: relative; display: flex; height: 31px; gap: 2px; padding: 4px;
    border: 1px solid var(--ink-2); margin: 6px 0 20px;
  }
  .bank i { flex: 1; background: var(--plate); border: 1px solid var(--etch); transform-origin: bottom; }
  .bank .live { background: color-mix(in srgb, var(--signal) 54%, var(--paper)); border-color: var(--signal); }
  .bank .waiting { color: var(--wire); background: var(--hatch); border-color: var(--wire); }
  .sweep { position: absolute; inset-block: -2px; width: 2px; transform: translateX(-100%); background: var(--copper); box-shadow: 0 0 6px var(--copper); }
  b, .spiking { color: var(--copper); }
  strong { color: var(--signal); text-transform: none; }
  .scope {
    position: relative; height: clamp(65px, 11cqi, 94px); margin: 6px 0 0;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / calc(100% / 6) 100%,
      linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 100% 33.3333%;
    border-bottom: 1px solid var(--wire); border-right: 1px solid var(--line);
  }
  svg { display: block; width: 100%; height: 100%; overflow: hidden; }
  polyline { fill: none; stroke: var(--signal); stroke-width: 1.6px; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .peaks { stroke: var(--copper); clip-path: inset(0 0 13% 0); }
  .scope i { position: absolute; right: -3px; transform: translateY(50%); width: 6px; height: 6px; border-radius: 50%; background: var(--signal); }
  .scope i.spiking { background: var(--copper); }
  @container (max-width: 400px) {
    .bank { gap: 1px; padding: 2px; height: 24px; }
    .board { padding: 0; }
  }
</style>
