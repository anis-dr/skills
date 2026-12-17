<script lang="ts">
  import { Compare } from "$ui/compare";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";
  import { Segmented } from "$ui/segmented";

  type Move = readonly [worker: number, action: "read" | "add" | "write"];
  const overlap: Move[] = [[0, "read"], [1, "read"], [0, "add"], [1, "add"], [0, "write"], [1, "write"]];
  const serial: Move[] = [[0, "read"], [0, "add"], [0, "write"], [1, "read"], [1, "add"], [1, "write"]];
  let mode = $state("overlap");
  let time = $state(overlap.length);
  let playing = $state(false);
  const locked = $derived(mode === "lock");
  const step = $derived(Math.floor(time));
  const rejected = $derived(!locked && step >= 2);
  const view = $derived.by(() => {
    const locals = [0, 0];
    const labels = ["Ready", "Ready"];
    let shared = 20;
    let current = -1;
    for (const [id, action] of (locked ? serial : overlap).slice(0, step)) {
      current = id;
      if (action === "read") locals[id] = shared;
      if (action === "add") locals[id]++;
      if (action === "write") shared = locals[id];
      labels[id] = (action === "read" ? "Read " : action === "add" ? "Sum " : "Put ") + locals[id];
    }
    return { shared, labels, current };
  });
</script>

{#snippet forks(active: number, failed: boolean)}
  <svg viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true">
    {#each [0, 1] as i}
      <path d="M46 0 V14 L62 30 H76 L86 40 V48" transform={i ? "translate(200) scale(-1 1)" : ""}
        class:active={active === i} class:failed={failed && i === 1}/>
    {/each}
  </svg>
{/snippet}

<Frame class="runtime" inset={false} label="Concurrent increments">
  <Compare compact labels={["Rust", "Go"]} readouts={["Compile time", "Runtime"]}>
    {#snippet first()}
      <div class="board">
        <div class="threads">
          {#each ["A", "B"] as name, i}
            <div class="chip" class:active={step > i} class:failed={rejected && i === 1}>
              {name}<strong>{locked ? "lock" : "&mut"}</strong>
            </div>
          {/each}
        </div>
        {@render forks(step ? Math.min(step - 1, 1) : -1, rejected)}
        <div class="gate" class:failed={rejected} class:active={locked && step >= 2}>Borrow check</div>
        <div class="register" class:blocked={rejected}>{rejected ? "E0499" : "age"}</div>
      </div>
      <div class="result">
        {#if rejected}<b class="fault">Build stops</b>{:else if step >= 2}<b>Build passes</b>{:else}Checking{/if}
      </div>
    {/snippet}
    {#snippet second()}
      <div class="board">
        <div class="threads">
          {#each view.labels as label, i}
            <div class="chip" class:active={view.current === i}>
              {i ? "B" : "A"}<strong>{label}</strong>
            </div>
          {/each}
        </div>
        {@render forks(view.current, false)}
        <div class="gate" class:active={locked}>{locked ? "Mutex" : "No lock"}</div>
        <div class="register">Age <strong>{view.shared}</strong></div>
      </div>
      <div class="result">
        {#if step < overlap.length}Target 22{:else if locked}<b>Both saved</b>{:else}<b class="fault">One lost</b>{/if}
      </div>
    {/snippet}
  </Compare>
  {#snippet footer()}
    <div class="controls">
      <Segmented label="Write policy" bind:value={mode} options={[{ label: "No lock", value: "overlap" }, { label: "Mutex", value: "lock" }]}
        onchange={() => { playing = false; time = overlap.length; }}/>
      <Playback autoplay duration={overlap.length} step={1} bind:value={time} bind:playing label="Increment steps"
        format={t => "Step " + Math.floor(t)}/>
    </div>
  {/snippet}
</Frame>

<style>
  .threads { display: grid; grid-template-columns: 1fr 1fr; gap: 8%; padding-top: 6px; }
  .chip { padding: 5px 0; }
  .chip strong { display: block; }
  svg { display: block; width: 100%; height: 48px; }
  path { stroke: var(--wire); stroke-width: 1; vector-effect: non-scaling-stroke; fill: none; }
  .gate { width: 88%; border: 1px solid var(--wire); margin: auto; line-height: 26px; background: var(--paper); }
  .active { color: var(--blue); border-color: currentColor; background: var(--blue-bg); }
  .failed { color: var(--red); border-color: currentColor; background: var(--red-bg); }
  path.active { stroke: currentColor; stroke-width: 2; }
  .register { position: relative; margin: 20px auto 0; width: 75%; font-size: var(--text-body);
    border-block: 1px solid var(--ink); line-height: 34px; background: var(--paper); }
  .register::before { content: ""; position: absolute; bottom: 100%; left: 50%; height: 20px; border-left: 1px solid var(--wire); }
  .blocked { color: var(--red); border-style: dashed; border-color: currentColor; }
  .blocked::before { border-left: 1px dashed; }
  .controls { display: grid; grid-template-columns: max-content 1fr; align-items: center; gap: 24px; }
  @container (max-width: 510px) {
    .controls { grid-template-columns: minmax(0, 1fr); gap: 10px; }
    .threads { gap: 4px; }
  }
</style>
