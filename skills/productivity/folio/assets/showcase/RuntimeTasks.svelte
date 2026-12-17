<script lang="ts">
  import { Compare } from "$ui/compare";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";

  const limit = 8;
  // Eight single arrivals followed by seven batches of eight.
  const arrivals = (t: number) => Math.floor(t <= limit ? t : limit + (t - limit) * 8);
  const duration = 15;
  let time = $state(duration);
  const tasks = $derived(arrivals(time));
  const admitted = $derived(Math.min(limit, tasks));
  const turn = $derived(Math.max(0, time - 1) * 1.5);
  const unit = (t: number) => Math.min(1, Math.max(0, t));
</script>

<Frame class="runtime" inset={false} label="Stack space for 64 tasks">
  <Compare compact labels={["OS threads", "Goroutines"]} readouts={[admitted * 2 + " MiB", tasks * 2 + " KiB"]}>
    {#snippet first()}
      <div class="board">
        <div class="engraving"><span>2 MiB each</span><span>OS</span></div>
        <div class="threads" class:full={tasks > limit} aria-hidden="true">
          {#each Array(limit) as _, i}
            {@const progress = unit(time - i)}
            <div class="row" style:opacity={unit(progress * 6)}
              style:transform={"translateY(" + (1 - unit(progress * 2)) ** 2 * -14 + "px)"}>
              <div class="stack" style:transform={"scaleX(" + unit(progress * 2) + ")"}></div>
              <div class="link"><i style:transform={"scaleX(" + unit((progress - .5) * 3) + ")"}></i></div>
              <b class="core" style:opacity={unit((progress - .8) * 5)}>{i + 1}</b>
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
        <div class="engraving"><span>2 KiB each</span></div>
        <div class="pool" aria-hidden="true">
          {#each Array(4) as _, lane}
            {@const active = tasks > lane && Math.floor(turn) % 4 === lane && time < duration}
            {@const phase = turn % 1}
            <div class="lane">
              <div class="queue">
                {#each Array(16) as _, i}
                  {@const id = i * 4 + lane}
                  <i class:used={id < tasks} class:picked={active && i === Math.floor(turn / 4) % Math.ceil((tasks - lane) / 4)}></i>
                {/each}
              </div>
              <div class="bus">
                {#if active}
                  <i style:top={phase * 100 + "%"}></i>
                {/if}
              </div>
              <b class="core" class:energized={active && phase > .72}>{lane + 1}</b>
            </div>
          {/each}
          <div class="chip scheduler">Scheduler</div>
        </div>
      </div>
      <div class="result"><b>{tasks} admitted</b></div>
    {/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay loop {duration} speed={1.35} step={1} bind:value={time} label="Task arrivals"
      format={t => arrivals(t) + (arrivals(t) === 1 ? " task" : " tasks")}/>
  {/snippet}
</Frame>

<style>
  .board .engraving { margin-bottom: 8px; text-transform: none; }
  .threads, .pool { height: 206px; position: relative; border-bottom: 1px solid var(--wire); padding: 5px 2%; }
  .threads { display: flex; flex-direction: column-reverse; gap: 4px; border-top: 1px solid var(--wire); }
  .threads::before, .threads::after { content: ""; position: absolute; top: -5px; height: 5px; width: 1px; background: var(--wire); }
  .threads::before { left: 0; }
  .threads::after { right: 0; }
  .full { border-top-color: var(--copper); box-shadow: inset 0 1px var(--copper); }
  .row { display: grid; grid-template-columns: 56% 18% 26%; align-items: center; flex: 1; }
  .stack, .link i { transform-origin: left; }
  .stack {
    color: var(--wire); border: 1px solid var(--ink-2); height: 100%; padding: 3px;
    background: var(--hatch) left / 70% 100% no-repeat content-box,
      repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 5px) right / 24% 100% no-repeat content-box;
  }
  .link i { display: block; background: var(--ink-2); height: 1px; }
  .core { border: 1px solid var(--ink-2); background: var(--plate); height: 100%; display: grid; place-items: center; }
  .core.energized { border-color: var(--signal); background: var(--blue-bg); }
  .pool { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4%; }
  .lane { display: grid; grid-template-rows: 94px 1fr 24px; }
  .queue { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; transform: scaleY(-1); }
  .queue i { background: var(--plate); border: 1px solid var(--etch); }
  .queue .used { background: color-mix(in srgb, var(--signal) 56%, var(--paper)); border-color: var(--signal); }
  .queue .picked { background: var(--ink); }
  .bus { position: relative; width: 1px; margin: auto; height: 100%; background: var(--wire); }
  .bus i { position: absolute; left: -3px; transform: translateY(-50%); background: var(--signal); width: 7px; height: 7px; }
  .scheduler { position: absolute; top: 121px; inset-inline: 0; line-height: 29px; }
  @container (max-width: 470px) {
    .queue { gap: 1px; }
    .pool { gap: 3%; }
  }
</style>
