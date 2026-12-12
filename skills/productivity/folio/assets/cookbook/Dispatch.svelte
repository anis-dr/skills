<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const jobs = [3, 2, 4, 1, 2];
  const duration = jobs.reduce((sum, seconds) => sum + seconds, 0);
  let time = $state(duration);

  function schedule(workers: number) {
    const free = Array(workers).fill(0) as number[];
    return jobs.map((seconds, i) => {
      const start = Math.min(...free);
      const lane = free.indexOf(start);
      free[lane] += seconds;
      return { name: String.fromCharCode(65 + i), seconds, start, end: start + seconds, lane };
    });
  }
  const serial = schedule(1);
  const parallel = schedule(2);
</script>

{#snippet chart(tasks: ReturnType<typeof schedule>)}
  {@const finish = Math.max(...tasks.map(t => t.end))}
  <div class="chart">
    {#each tasks as task}
      <div class="job" class:alternate={task.lane === 1} style:left={100 * task.start / duration + "%"}
        style:width={100 * task.seconds / duration + "%"} style:top={task.lane * 34 + 8 + "px"}>
        <div class="fill" style:width={Math.min(100, Math.max(0, (time - task.start) / task.seconds * 100)) + "%"}></div>
        <span>{task.name}</span>
      </div>
    {/each}
    {#if time < duration}<div class="cursor" style:left={time / duration * 100 + "%"}></div>{/if}
  </div>
  <div class="ticks"><span>0s</span><span>4s</span><span>8s</span><span>12s</span></div>
  <div class="result">
    {#if time >= finish}Finished in {finish}s{:else}{tasks.filter(t => time >= t.end).length} of {jobs.length} finished{/if}
  </div>
{/snippet}

<Frame inset={false}>
  <Compare labels={["One worker", "Two workers"]}>
    {#snippet first()}{@render chart(serial)}{/snippet}
    {#snippet second()}{@render chart(parallel)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback {duration} speed={2} bind:value={time} label="Seconds since dispatch"/>
  {/snippet}
</Frame>

<style>
  .chart {
    position: relative; height: 80px;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / 33.33333% 100%;
    border-right: 1px solid var(--line);
  }
  .job {
    position: absolute; padding-inline: 1px; height: 28px; isolation: isolate; display: grid; place-items: center;
    border-inline: 1px solid var(--paper); background: var(--grey-bg); border-radius: 5px; overflow: hidden;
    font-size: var(--text-label); font-weight: 600; color: var(--ink-2);
  }
  .fill { position: absolute; inset: 0 auto 0 0; z-index: -1; background: color-mix(in srgb, var(--blue) 30%, var(--paper)); }
  .alternate .fill { background: color-mix(in srgb, var(--amber) 35%, var(--paper)); }
  .cursor { position: absolute; width: 1px; inset-block: 0; background: var(--ink); }
  .cursor::before { content: ""; display: block; height: 5px; width: 5px; border-radius: 50%; background: inherit; margin-left: -2px; }
  .ticks { display: flex; justify-content: space-between; font-size: var(--text-caption); color: var(--muted); }
  .result { margin-top: 12px; font-size: var(--text-label); color: var(--ink-2); font-variant-numeric: tabular-nums; }
</style>
