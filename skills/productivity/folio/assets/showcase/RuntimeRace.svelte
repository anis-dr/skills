<script lang="ts">
  import { Compare } from "$ui/compare";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";
  import { Segmented } from "$ui/segmented";

  let mode = $state("overlap");
  let time = $state(6);
  let playing = $state(false);
  const locked = $derived(mode === "lock");
  const rejected = $derived(!locked && time >= 2);
  const age = $derived(time === 6 && locked ? 22 : time >= (locked ? 3 : 5) ? 21 : 20);
  const unit = (t: number) => Math.max(0, Math.min(1, t));

  function worker(i: number) {
    const value = locked ? 20 + i : 20;
    const read = locked ? time - 3 * i : time / 2;
    const add = locked ? read - 1 : (time - 2) / 2;
    const write = locked ? read - 2 : time - 4 - i;
    const label = read < 1 ? "Ready" : add < .2 ? "Read " + value : add < .7 ? value + " + 1"
      : write < 1 ? "Sum " + (value + 1) : "Put " + (value + 1);
    const reading = read >= 0 && read < 1;
    const writing = write >= 0 && write < 1;
    const packet = reading ? "Read " + value : writing ? "Put " + (value + 1) : "";
    return { label, packet, progress: reading ? 1 - read : write, adding: add >= 0 && add < 1 };
  }
</script>

{#snippet circuit(compile: boolean)}
  <div class="board">
    <div class="threads">
      {#each ["A", "B"] as name, i}
        {@const core = worker(i)}
        {@const active = compile ? time >= i && time < i + 1 : !!core.packet || core.adding}
        <div class="chip" class:energized={active}>
          <span>{compile ? "Task" : "Core"} {name}</span>
          <strong>{compile ? (locked ? "lock" : "&mut") : core.label}</strong>
        </div>
      {/each}
    </div>
    <div class="links" class:shared={!compile} aria-hidden="true">
      {#each [0, 1] as i}
        {@const core = worker(i)}
        {@const progress = compile ? time - i : core.progress}
        {@const packet = compile ? (locked ? "lock" : "&mut") : core.packet}
        {@const active = !!packet && progress >= 0 && progress < 1}
        {@const t = unit(progress)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class:active>
          <path d={i ? "M77 0 V66 L68 88 V100" : "M23 0 V66 L32 88 V100"}/>
        </svg>
        {#if active}
          {@const x = 23 + unit((t - .66) / .22) * 9}
          <span class="packet" style:left={(i ? 100 - x : x) + "%"} style:top={t * 100 + "%"}>{packet}</span>
        {/if}
      {/each}
    </div>
    {#if compile}
      <div class="gate etched" class:failed={rejected} class:energized={!rejected && time >= 1}>
        {rejected ? "E0499" : "Borrow check"}
      </div>
      <div class="register blocked">user.age</div>
    {:else}
      {#if locked}<span class="lock">Mutex</span>{/if}
      <div class="register" class:failed={!locked && time === 6}>
        Age <strong>{age}</strong>{#if !locked && time === 6}<span>≠ 22</span>{/if}
      </div>
    {/if}
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Concurrent increments">
  <Compare compact labels={["Rust", "Go"]} readouts={["Compile time", "Runtime"]}>
    {#snippet first()}
      {@render circuit(true)}
      <div class="result">
        {#if rejected}<b class="fault">Build stops</b>{:else if time >= 2}<b>Build passes</b>{:else}Checking{/if}
      </div>
    {/snippet}
    {#snippet second()}
      {@render circuit(false)}
      <div class="result">
        {#if time < 6}Target 22{:else if locked}<b>Both saved</b>{:else}<b class="fault">One lost</b>{/if}
      </div>
    {/snippet}
  </Compare>
  {#snippet footer()}
    <div class="controls">
      <Segmented label="Write policy" bind:value={mode} options={[{ label: "No lock", value: "overlap" }, { label: "Mutex", value: "lock" }]}
        onchange={() => { playing = false; time = 6; }}/>
      <Playback autoplay loop duration={6} speed={.8} step={1} bind:value={time} bind:playing label="Increment steps"
        format={t => "Step " + Math.floor(t)}/>
    </div>
  {/snippet}
</Frame>

<style>
  .threads { display: grid; grid-template-columns: 46% 46%; gap: 8%; padding-top: 6px; }
  .chip { padding: 9px 0; }
  .chip span { font-size: .88em; text-transform: uppercase; }
  .chip strong { display: block; line-height: 1.6; }
  .links { position: relative; height: 84px; }
  .shared { height: 134px; }
  .lock { position: absolute; left: 50%; transform: translateX(-50%); top: 50%; color: var(--signal); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--wire); }
  path { stroke: currentColor; vector-effect: non-scaling-stroke; fill: none; }
  .active { color: var(--signal); stroke-width: 1.7px; }
  .packet {
    position: absolute; transform: translate(-50%, -50%); white-space: nowrap; z-index: 1;
    color: var(--ink); padding: 3px 6px; border: 1px solid var(--signal); background: var(--blue-bg);
  }
  .board .gate { width: 90%; height: 28px; margin: auto; justify-content: space-between; }
  .board .gate::after { margin-left: 3px; }
  .register {
    position: relative; margin: 22px auto 0; width: 80%; height: 40px; display: flex; align-items: center;
    justify-content: center; gap: 7%; border: 1px solid var(--ink-2); background: var(--plate);
  }
  .register strong { font-size: 1.45em; }
  .shared ~ .register { margin-top: 0; }
  .blocked::before { content: ""; position: absolute; bottom: 100%; left: 50%; height: 23px; border-left: 1px dashed var(--wire); }
  .blocked { color: var(--muted); border: 1px dashed var(--wire); background: transparent; }
  .board .failed { border-color: var(--copper); color: var(--copper); background: color-mix(in srgb, var(--copper) 10%, var(--paper)); }
  .controls { display: grid; grid-template-columns: max-content 1fr; align-items: center; gap: 24px; }
  @container (max-width: 510px) {
    .controls { grid-template-columns: minmax(0, 1fr); gap: 10px; }
    .board .gate { justify-content: center; }
    .register { width: 100%; }
    .lock { display: none; }
    .packet { font-size: 10px; padding: 2px; }
  }
</style>
