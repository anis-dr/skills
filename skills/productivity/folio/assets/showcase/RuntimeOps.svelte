<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const interpreted = ["Find age", "Check type", "Unbox", "Add 1", "Box 21"];
  const native = ["Add 1"];
  const width = 300;
  const height = 258;
  const inset = 48;
  const pitch = 36;
  const duration = 18;
  let time = $state(duration);

  const count = (cycles: number) => Math.floor(cycles) + (Math.floor(cycles) === 1 ? " op" : " ops");

  // The last leg carries the completed value out to the counter.
  function route(y: number, last: boolean) {
    const out = `M${width - inset} ${y}`;
    return last ? `${out} H274 V228 H${width / 2} V${height}`
      : `${out} h16 v${pitch / 2} H${inset - 16} v${pitch / 2} H${inset}`;
  }
</script>

{#snippet wire(d: string, progress: number)}
  <path {d} fill="none" stroke="var(--wire)" stroke-linecap="square" vector-effect="non-scaling-stroke"/>
  {#if progress >= 0 && progress < 1}
    <path {d} pathLength="1" fill="none" stroke="currentColor" stroke-width="4"
      stroke-dasharray=".065 1" stroke-dashoffset={.065 - progress * 1.065}/>
  {/if}
{/snippet}

{#snippet cpu(code: string[], period: number)}
  {@const done = Math.floor(time / period)}
  {@const phase = time === duration ? -1 : time / period - done}
  {@const start = code === native ? 132 : 60}
  {@const cursor = (phase - .10) / (code === native ? .39 : .165)}
  <div class="board" style:--tone={code === native ? "var(--signal)" : "var(--copper)"}>
    <div class="circuit" style:--inset={inset / width * 100 + "%"}>
      <div class="chip die">
        <div class="engraving"><b>CPU</b><span>{code === native ? "Native" : "Interpreter"}</span></div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        {@render wire(`M0 ${start} H${inset}`, phase / .10)}
        {#each code as _, i}
          {@const last = i === code.length - 1}
          {@const exit = code === native ? .49 : .10 + .165 * (i + .65)}
          {@render wire(route(start + pitch * i, last), (phase - exit) / (last ? 1 - exit : .165 * .35))}
        {/each}
      </svg>
      {#each code as instruction, i}
        {@const active = cursor >= i && cursor < i + (code === native ? 1 : .65)}
        <div class="etched" class:energized={active} style:top={(start + i * pitch) / height * 100 + "%"}>
          {instruction}
        </div>
      {/each}
    </div>
    <div class="counter" aria-hidden="true">
      {#each Array(duration) as _, i}
        <i class:lit={i < done}></i>
      {/each}
    </div>
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Adding one to an integer field">
  <Compare compact labels={["Python", "Go and Rust"]} readouts={[count(time / 6), count(time)]}>
    {#snippet first()}{@render cpu(interpreted, 6)}{/snippet}
    {#snippet second()}{@render cpu(native, 1)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay loop {duration} speed={1.12} bind:value={time} step={1} label="Addition cycles"
      format={t => "Cycle " + Math.floor(t)}/>
  {/snippet}
</Frame>

<style>
  .board { padding: 6px 5% 0; }
  /* Both the SVG and the instructions use the full distance to the counter. */
  .circuit { position: relative; padding-bottom: clamp(17px, 2.56cqi, 20px); }
  .die { height: clamp(213px, 32cqi, 256px); }
  .engraving { position: absolute; inset: 4% 6% auto; }
  .engraving b { color: var(--ink); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--tone); }
  .etched { position: absolute; inset-inline: var(--inset); height: 9.6%; transform: translateY(-50%); }
  .board::before, .board::after {
    position: absolute; content: ""; top: 12%; bottom: 21%; width: 5px;
    background: repeating-linear-gradient(var(--wire) 0 1.5px, transparent 1.5px 8px);
  }
  .board::before { right: 95%; }
  .board::after { left: 95%; }
  .counter {
    display: flex; gap: 2px; padding: 3px; height: 16px; border: 1px solid var(--wire);
  }
  i { flex: 1; background: var(--etch); }
  .lit { background: var(--tone); }
  @container (max-width: 400px) {
    .board { padding-inline: 4px; }
    .board::before { right: calc(100% - 4px); }
    .board::after { left: calc(100% - 4px); }
    .counter { gap: 1px; }
    .engraving { justify-content: center; }
    .engraving b { display: none; }
  }
</style>
