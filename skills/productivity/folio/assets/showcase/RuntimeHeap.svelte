<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const duration = 48;
  let time = $state(duration);
  const sample = $derived(Math.floor(time));
  // Eight long-lived blocks. A temporary block lives for one sample out of two.
  const temporary = $derived(sample % 2);
  const live = $derived(8 + temporary);
  const waiting = $derived(Math.floor(sample % 16 / 2));
  const collecting = (i: number) => i > 0 && i % 16 === 0;

  function latency(i: number, gc: boolean) {
    return (gc && collecting(i) ? 16 : 3 + (i * 7 % 11) / 5);
  }
  const trace = (gc: boolean) => Array.from({ length: duration + 1 }, (_, i) =>
    i + "," + (20 - latency(i, gc))).join(" ");
</script>

{#snippet heap(gc: boolean)}
  {@const deferred = gc ? waiting : 0}
  <div class="memory">
    <div class="chip bank" aria-hidden="true">
      {#each Array(16) as _, i}
        <i class:live={i < live} class:waiting={i >= live && i < live + deferred}></i>
      {/each}
    </div>
    <div class="status">
      {#if gc && collecting(sample)}<b>GC sweep</b>
      {:else if gc}{deferred} pending
      {:else}{live} live{/if}
    </div>
    <div class="latency">p99 <strong>{latency(sample, gc)} ms</strong></div>
    <div class="trace" aria-hidden="true">
      <svg viewBox="0 0 48 20" preserveAspectRatio="none">
        <polyline points={trace(gc)} stroke="var(--wire)" opacity=".55"/>
        <polyline points={trace(gc)} stroke="var(--blue)" style:clip-path={"inset(0 " + (1 - time / duration) * 100 + "% 0 0)"}/>
      </svg>
      {#if gc}
        {#each [16, 32, 48] as cycle}
          {#if sample >= cycle}<i class="spike" style:left={cycle / duration * 100 + "%"}></i>{/if}
        {/each}
      {/if}
      <div class="cursor" style:left={time / duration * 100 + "%"}></div>
    </div>
    <div class="axis"><span>0</span><span>24</span><span>48</span></div>
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Simulated heap occupancy and request latency">
  <Compare compact labels={["Rust", "Go"]}
    readouts={[live + " blocks", (live + waiting) + " blocks"]}>
    {#snippet first()}{@render heap(false)}{/snippet}
    {#snippet second()}{@render heap(true)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay {duration} speed={5} step={1} bind:value={time} label="Heap sample" format={t => "Sample " + Math.floor(t)}/>
  {/snippet}
</Frame>

<style>
  .memory { padding: 6px 3px 0; font: 400 var(--text-caption)/1.4 var(--mono); }
  .bank { display: grid; grid-template-columns: repeat(8, 1fr); padding: 5px; gap: 3px; }
  .bank i { height: 19px; background: var(--grey-bg); border: 1px solid var(--line); border-radius: 2px; }
  .bank .live { background: var(--blue); border-color: var(--blue); box-shadow: inset 0 0 0 2px var(--blue-bg); }
  .bank .waiting { color: var(--amber); background: var(--hatch), var(--amber-bg); border-color: currentColor; }
  .status { margin: 10px 0 18px; color: var(--ink-2); }
  .status b { color: var(--amber); }
  .latency, .axis { display: flex; align-items: baseline; justify-content: space-between; }
  .trace { position: relative; height: 76px; margin: 6px 0;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / calc(100% / 6) 100%,
      linear-gradient(var(--line) 1px, transparent 1px) 0 0 / 100% 50%;
    border-bottom: 1px solid var(--line); }
  svg { width: 100%; height: 100%; overflow: visible; }
  polyline { fill: none; vector-effect: non-scaling-stroke; stroke-width: 1.7px; stroke-linejoin: round; }
  .cursor { position: absolute; inset-block: 0; border-left: 1px dashed var(--ink-2); }
  .spike { position: absolute; top: 20%; width: 8px; height: 8px; transform: translate(-50%, -50%); border-radius: 50%; background: var(--amber); z-index: 1; }
  .axis { color: var(--muted); }
</style>
