<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const go = 64;
  const rust = 181;
  let seconds = $state(rust);
  const clock = (t: number) => Math.floor(t / 60) + "m " + String(Math.floor(t % 60)).padStart(2, "0") + "s";
  const unit = (t: number) => Math.max(0, Math.min(t, 1));
  const ease = (t: number) => (1 - Math.cos(Math.PI * unit(t))) / 2;
</script>

{#snippet meter(name: string, progress: number, rows = 1)}
  <div class="compiler">
    <strong>{name}</strong>
    <div class="meter">
      {#each Array(rows) as _, row}
        {@const fill = unit(progress * rows - row)}
        <div class="track" class:reverse={row % 2 === 1}>
          <div class="fill" class:finished={fill === 1} style:transform={"scaleX(" + fill + ")"}></div>
        </div>
      {/each}
    </div>
  </div>
{/snippet}

{#snippet press(total: number)}
  {@const runtime = total === go}
  {@const ready = seconds >= total}
  {@const stroke = (seconds - total + 21) / 21}
  {@const down = ease(stroke / .48)}
  {@const up = ease((stroke - .54) / .46)}
  {@const depth = runtime ? 54 : 81}
  <div class="board">
    <div class="tools">
      {#if runtime}
        {@render meter("Go compiler", seconds / (go - 21))}
      {:else}
        {@render meter("rustc", seconds / 27)}
        {@render meter("LLVM", (seconds - 27) / (rust - 48), 3)}
      {/if}
    </div>
    <div class="rails" aria-hidden="true">
      <div class="pistons" style:height={12 + depth * (down - up) + "px"}></div>
      <div class="head" style:transform={"translateY(" + depth * (down - up) + "px)"}></div>
      {#if stroke > 0}
        <div class="binary" style:transform={"translateY(" + (down - 1) * depth + "px)"}
          style:opacity={unit(stroke * 8)}>
          <div class="layer">App code</div>
          {#if runtime}<div class="layer linked">Go runtime</div>{/if}
        </div>
      {/if}
    </div>
    <div class="base etched" class:energized={ready}>{ready ? "Binary ready" : "Building"}</div>
  </div>
{/snippet}

<Frame class="runtime" inset={false} label="Cold builds on Laravel Cloud">
  <Compare compact labels={["Go", "Rust"]} readouts={[clock(Math.min(seconds, go)), clock(seconds)]}>
    {#snippet first()}{@render press(go)}{/snippet}
    {#snippet second()}{@render press(rust)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay loop duration={rust} speed={23} bind:value={seconds} step={1} label="Build time" format={clock}/>
  {/snippet}
</Frame>

<style>
  .board { padding: 0 3% 6px; }
  .tools { display: flex; gap: 9px; }
  .compiler {
    flex: 1; text-align: start; border: 1px solid var(--ink-2);
    padding: 8px; background: var(--plate); box-shadow: 0 3px var(--etch);
  }
  .compiler + .compiler { flex: 2; position: relative; }
  .compiler + .compiler::before { content: ""; position: absolute; right: 100%; top: 42%; width: 10px; height: 7px; border-block: 1px solid var(--wire); }
  strong { display: block; border-bottom: 1px solid var(--etch); padding-bottom: 5px; }
  .meter { display: flex; flex-direction: column; gap: 2px; height: 22px; margin-top: 5px; }
  .track { flex: 1; background: var(--etch); position: relative; }
  .track::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 6px, var(--paper) 6px 7px); }
  .reverse { transform: scaleX(-1); }
  .fill { transform-origin: left; height: 100%; background: var(--copper); border-right: 3px solid var(--ink); }
  .finished { background: var(--wire); border: none; }
  .rails {
    position: relative; height: 132px; margin-inline: 4%; border-inline: 5px double var(--wire);
    background: repeating-linear-gradient(var(--wire) 0 1px, transparent 1px 7px) 3px 0 / 4px 100% no-repeat;
  }
  .pistons { position: absolute; inset: 0 22% auto; border-inline: 6px double var(--wire); }
  .head, .binary { position: absolute; inset-inline: 9%; }
  .head { top: 12px; height: 12px; border: 1px solid var(--ink-2); background: var(--paper); box-shadow: inset 0 -3px var(--ink-2); }
  .head::before { content: ""; position: absolute; inset: 0 24% 3px; background: var(--hatch); color: var(--wire); }
  .binary { bottom: 0; }
  .layer {
    --tone: var(--copper);
    height: 27px; display: grid; place-items: center; border: 1px solid var(--tone);
    color: var(--tone); background: color-mix(in srgb, var(--tone) 17%, var(--paper)); font-weight: 600;
  }
  .linked { --tone: var(--signal); border-top: 0; }
  .board .base { height: 28px; text-transform: uppercase; justify-content: space-between; }
  .board .base::before, .board .base::after { width: 16%; }
  .board .base::after { margin-left: 3px; }
  .base { box-shadow: 0 4px var(--etch); }
  @container (max-width: 470px) {
    .board { padding-inline: 0; }
    .compiler { padding: 6px 4px; }
    .rails { margin-inline: 2%; background: none; }
    .head, .binary { inset-inline: 4%; }
    .board .base { justify-content: center; }
  }
</style>
