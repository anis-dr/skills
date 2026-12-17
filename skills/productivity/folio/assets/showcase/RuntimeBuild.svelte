<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const go = 64;
  const rust = 181;
  let seconds = $state(rust);
  const clock = (t: number) => Math.floor(t / 60) + "m " + String(Math.floor(t % 60)).padStart(2, "0") + "s";
</script>

{#snippet press(total: number, compiler: string, runtime: boolean)}
  {@const progress = Math.min(seconds / total, 1)}
  {@const ready = progress === 1}
  <div class="board">
    <div class="chip compiler">
      {compiler}
      <div class="meter">
        <div style:width={progress * 100 + "%"}></div>
      </div>
    </div>
    <div class="rails">
      <div class="head" style:top={progress * 100 + "%"}></div>
    </div>
    <div class="binary" class:ready>
      <div class="layer">App code</div>
      {#if runtime}<div class="layer linked">Go runtime</div>{/if}
    </div>
    <div class="base"></div>
  </div>
  <div class="result">
    {#if ready}<b>Binary ready</b>{:else}{Math.floor(progress * 100)}% elapsed{/if}
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Cold builds on Laravel Cloud">
  <Compare compact labels={["Go", "Rust"]} readouts={[clock(Math.min(seconds, go)), clock(seconds)]}>
    {#snippet first()}{@render press(go, "Go compiler", true)}{/snippet}
    {#snippet second()}{@render press(rust, "rustc → LLVM", false)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay duration={rust} speed={24} bind:value={seconds} step={1} label="Build time" format={clock}/>
  {/snippet}
</Frame>

<style>
  .board { display: grid; grid-template-rows: auto 1fr auto auto; padding: 6px 4% 0; height: 200px; }
  .compiler { padding: 9px 8%; font-weight: 600; }
  .meter { position: relative; height: 17px; margin-top: 6px; background: var(--etch); }
  .meter div { height: 100%; background: var(--blue); }
  .meter::after { content: ""; position: absolute; inset: 0;
    background: repeating-linear-gradient(90deg, transparent 0 calc(5% - 1px), var(--paper) calc(5% - 1px) 5%); }
  .rails {
    position: relative; margin-inline: 12%; border-inline: 4px double var(--wire);
    background: repeating-linear-gradient(to bottom, var(--wire) 0 1px, transparent 1px 7px) 7px 0 / 5px 100% no-repeat;
  }
  .head { position: absolute; inset-inline: -9%; height: 8px; transform: translateY(-50%);
    border: 1px solid var(--ink-2); background: var(--paper); box-shadow: 0 2px 0 var(--ink-2); }
  .head::before { content: ""; position: absolute; inset: 0 32%; background: var(--hatch); color: var(--wire); }
  .binary { position: relative; margin-inline: auto; width: 86%; color: var(--muted); background: var(--paper); }
  .layer { display: flex; gap: 4px; align-items: center; border: 1px dashed var(--wire); padding: 4px; }
  .layer::before, .layer::after { content: ""; flex: 1; height: 14px; background: var(--hatch); }
  .linked { border-top: 0; }
  .ready .layer { background: var(--blue-bg); color: var(--blue); border-style: solid; border-color: currentColor; font-weight: 600; }
  .ready .linked { color: var(--ink-2); background: var(--grey-bg); }
  .base { height: 8px; background: var(--etch); border-block: 1px solid var(--ink-2); }
</style>
