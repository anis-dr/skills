<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Compare } from "$ui/compare";
  import { Playback } from "$ui/playback";

  const interpreted = ["Find age", "Pick +", "Unpack", "Add 1", "Box 21"];
  const native = ["Load age", "Add 1"];
  const duration = interpreted.length;
  let time = $state(duration);
  const count = (ops: string[]) => Math.min(Math.floor(time), ops.length);
</script>

{#snippet processor(ops: string[])}
  {@const done = count(ops) === ops.length}
  <div class="board">
    <div class="chip cpu">
      <div class="operand">age = 20</div>
      <div class="steps">
        {#each ops as op, i}
          <div class="op" class:active={time > i && time < i + 1} class:complete={i < count(ops)}>
            <span>{i + 1}</span>{op}
            <i style:--fraction={Math.min(1, Math.max(0, time - i))}></i>
          </div>
        {/each}
      </div>
    </div>
    <div class="port" class:done>{done ? "21" : "…"}</div>
  </div>
{/snippet}

<Frame label="Adding one to an integer field" inset={false} class="runtime">
  <Compare compact labels={["Python", "Go and Rust"]}
    readouts={[count(interpreted) + " / " + interpreted.length, count(native) + " / " + native.length]}>
    {#snippet first()}{@render processor(interpreted)}{/snippet}
    {#snippet second()}{@render processor(native)}{/snippet}
  </Compare>
  {#snippet footer()}
    <Playback autoplay {duration} bind:value={time} step={1} label="Addition steps" format={t => "Step " + Math.floor(t)}/>
  {/snippet}
</Frame>

<style>
  .board { padding-top: 6px; }
  .cpu {
    margin: 0 auto; width: min(84%, 252px); padding: 9px clamp(6px, 2cqi, 18px) 12px;
    background: var(--code-bg); outline: 1px solid var(--etch); outline-offset: -4px;
  }
  .operand { color: var(--ink-2); margin-bottom: 8px; }
  .steps { background: linear-gradient(var(--wire) 0 0) center / 1px 100% no-repeat; display: grid; align-content: center; justify-items: center; gap: 6px; height: 154px; }
  .op {
    position: relative; display: flex; align-items: center; width: 100%; height: 26px;
    background: var(--paper); border: 1px solid var(--wire); border-radius: 3px;
    gap: 9px; color: var(--muted); text-align: left;
  }
  .op span { border-right: 1px solid var(--line); width: 25px; text-align: center; }
  .op i { margin-left: auto; margin-right: 6px; width: 16%; height: 12px; background: var(--hatch); transform: scaleX(var(--fraction)); transform-origin: left; }
  .complete { color: var(--blue); border-color: color-mix(in srgb, var(--blue) 55%, var(--paper)); background: var(--blue-bg); }
  .active { color: var(--amber); background: var(--amber-bg); border-color: currentColor; box-shadow: 0 0 0 2px var(--amber-bg); font-weight: 600; }
  .port { position: relative; width: 58px; margin: 18px auto 0; color: var(--muted); font-size: var(--text-body); border: 1px solid; border-radius: 3px; background: var(--paper); }
  .port::before { content: ""; position: absolute; bottom: 100%; left: 50%; height: 18px; border-left: 1px solid; }
  .done { background: var(--blue); color: var(--on-accent); border-color: var(--blue); }
  .done::before { color: var(--blue); }
  @container (max-width: 320px) { .op i { display: none; } }
  @container (max-width: 470px) {
    .cpu { width: 96%; }
    .op { gap: 5px; }
    .op span { width: 18px; }
    .op i { width: 9%; margin-right: 3px; }
  }
</style>
