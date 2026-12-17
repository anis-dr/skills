<script lang="ts">
  import { Compare } from "$ui/compare";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";

  const limit = 8;
  const duration = 64;
  let time = $state(duration);
  const tasks = $derived(Math.floor(time));
  const admitted = $derived(Math.min(limit, tasks));
</script>

<Frame class="runtime" inset={false} label="Stack space for 64 tasks">
  <Compare compact labels={["OS threads", "Goroutines"]} readouts={[admitted * 2 + " MiB", tasks * 2 + " KiB"]}>
    {#snippet first()}
      <div class="board">
        <div class="legend"><span>2 MiB</span><span>Thread</span></div>
        <div class="threads" class:full={tasks > limit} aria-hidden="true">
          {#each Array(limit) as _, i}
            <div class="row" class:used={i < admitted}>
              <span></span><i></i><b>{i + 1}</b>
            </div>
          {/each}
        </div>
      </div>
      <div class="result">
        {#if tasks > limit}<b class="fault">{tasks - limit} blocked</b>{:else}{admitted} admitted{/if}
      </div>
    {/snippet}
    {#snippet second()}
      <div class="board">
        <div class="legend"><span>2 KiB each</span></div>
        <div class="pool" aria-hidden="true">
          {#each Array(4) as _, lane}
            <div class="queue">
              {#each Array(16) as _, i}
                {@const id = i * 4 + lane}
                <i class:used={id < tasks} class:running={id < tasks && id >= tasks - 4}></i>
              {/each}
            </div>
          {/each}
        </div>
        <div class="chip scheduler">Scheduler</div>
        <div class="pool">
          {#each Array(4) as _, lane}
            <b class="worker" class:used={lane < tasks}>{lane + 1}</b>
          {/each}
        </div>
      </div>
      <div class="result"><b>{tasks} admitted</b></div>
    {/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay {duration} speed={8} step={1} bind:value={time} label="Tasks requested" format={t => Math.floor(t) + " tasks"}/>
  {/snippet}
</Frame>

<style>
  .board { height: 210px; display: flex; flex-direction: column; }
  .legend { display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--ink-2); }
  .threads { display: grid; gap: 4px; padding-top: 6px; border-top: 1px dashed var(--wire); }
  .full { border-color: var(--red); }
  .row { display: grid; grid-template-columns: 1fr 14% 25%; align-items: center; color: var(--wire); }
  .row span, .row b, .worker { border: 1px solid var(--etch); background: var(--paper); border-radius: 2px; height: 19px; }
  .row i { height: 1px; background: var(--etch); }
  .row.used span { color: var(--blue); border-color: currentColor; background: var(--hatch), var(--blue-bg); }
  .row.used i { background: var(--ink-2); }
  .row.used b, .worker.used { color: var(--ink); border-color: var(--ink-2); }
  .pool { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(4px, 1.8cqi, 18px); }
  .queue { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; height: 91px; }
  .queue i { background: var(--grey-bg); border: 1px solid var(--etch); }
  .queue i.used { background: color-mix(in srgb, var(--blue) 53%, var(--paper)); border-color: transparent; }
  .queue i.running { background: var(--blue); }
  .queue, .worker { position: relative; }
  .queue::after, .worker::before { content: ""; position: absolute; left: 50%; width: 1px; height: 19px; background: var(--wire); }
  .queue::after { top: 100%; }
  .worker::before { bottom: 100%; }
  .scheduler { margin: 18px 0; background: var(--blue-bg); color: var(--blue); border-color: currentColor; line-height: 30px; }
  .worker { height: 25px; line-height: 23px; color: var(--wire); }
</style>
