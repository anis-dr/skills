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
  const clock = (seconds: number) => (Math.floor(seconds * 10) / 10).toFixed(1) + "s";
  const elapsed = (tasks: typeof serial) => Math.min(time, Math.max(...tasks.map(task => task.end)));
</script>

{#snippet chart(tasks: typeof serial)}
  {@const printed = tasks.filter(task => time >= task.end)}
  <div class="chart">
    {#each tasks as task}
      {@const progress = Math.min(1, Math.max(0, (time - task.start) / task.seconds))}
      <div class="job" class:alternate={task.lane === 1} class:done={progress === 1}
        style:left={100 * task.start / duration + "%"} style:width={100 * task.seconds / duration + "%"}
        style:top={task.lane * 36 + 10 + "px"}>
        <div class="fill" style:transform={"scaleX(" + progress + ")"}></div>
        <span>{task.name}</span>
      </div>
    {/each}
    <div class="cursor" style:left={elapsed(tasks) / duration * 100 + "%"}></div>
  </div>
  <div class="ticks"><span>0s</span><span>4s</span><span>8s</span><span>12s</span></div>
  <div class="output">
    <span>Printed <strong>{printed.length} / {jobs.length}</strong></span>
    <div class="sheets">
      {#each tasks as task}
        {@const feed = Math.max(0, Math.min(1, (time - task.start) / task.seconds))}
        <span class="slot" role="img" aria-label={task.name + (feed === 1 ? " printed" : feed > 0 ? " printing" : " pending")}>
          <span class="sheet" class:printed={feed === 1} class:alternate={task.lane === 1}
            style:transform={"translateY(" + (feed - 1) * 100 + "%)"}>{task.name}</span>
        </span>
      {/each}
    </div>
  </div>
{/snippet}

<Frame inset={false} label="Print time by worker count">
  <Compare labels={["One worker", "Two workers"]} readouts={[clock(elapsed(serial)), clock(elapsed(parallel))]}>
    {#snippet first()}{@render chart(serial)}{/snippet}
    {#snippet second()}{@render chart(parallel)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay loop {duration} speed={1.5} bind:value={time} format={clock} label="Seconds since dispatch"/>
  {/snippet}
</Frame>

<style>
  .chart {
    position: relative; height: 84px;
    background: linear-gradient(to right, var(--line) 1px, transparent 1px) 0 0 / 33.33333% 100%,
      radial-gradient(circle, var(--line) .7px, transparent .9px) center / 10px 10px;
    border-right: 1px solid var(--line);
  }
  .job {
    --tone: var(--blue);
    position: absolute; height: 28px; isolation: isolate; display: grid; place-items: center;
    border-inline: 1px solid var(--paper); background: var(--grey-bg); border-radius: 3px; overflow: hidden;
    font: 600 var(--text-label)/1 var(--mono); color: var(--ink-2);
  }
  .alternate { --tone: var(--amber); }
  .fill { position: absolute; inset: 0; z-index: -1; transform-origin: left;
    background: repeating-linear-gradient(-45deg, var(--tone) 0 1px, transparent 1px 4px); opacity: .5; }
  .done { color: var(--on-accent); }
  .done .fill { opacity: 1; background: var(--tone); }
  .cursor { position: absolute; width: 1px; inset-block: 0; background: var(--ink); }
  .cursor::before { content: ""; position: absolute; top: 0; left: -3px; border: 4px solid transparent; border-top-color: var(--ink); }
  .ticks, .output { display: flex; align-items: center; justify-content: space-between; }
  .ticks { margin-top: 4px; font: 400 var(--text-caption)/1.4 var(--mono); color: var(--muted); }
  .output { border-top: 1px solid var(--line); margin-top: 14px; padding-top: 14px; font-size: var(--text-label); color: var(--ink-2); }
  .output strong { margin-left: 4px; font: 500 var(--text-label)/1 var(--mono); color: var(--ink); }
  .sheets { display: flex; gap: 5px; }
  .slot { height: 31px; overflow: hidden; border-top: 2px solid var(--ink-2); background: var(--grey-bg); }
  .sheet {
    width: 23px; height: 29px; display: grid; align-items: end; justify-items: center; padding-bottom: 2px;
    font: 500 var(--text-caption)/1.1 var(--mono); border: 1px solid var(--tone, var(--blue)); color: var(--ink);
    background: var(--paper) repeating-linear-gradient(var(--muted) 0 1px, transparent 1px 3px) center 4px / 60% 5px no-repeat;
  }
  .printed { border-color: var(--ink-2); }
</style>
