<script lang="ts">
  import { BarChart } from "$ui/bar-chart";
  import { Counter } from "$ui/counter";
  import { Frame } from "$ui/frame";
  import { NumberField } from "$ui/number-field";
  import { Toolbar } from "$ui/toolbar";

  const arrivals = [1, 3, 4, 4, 8, 10, 7, 3, 2, 2, 1, 0];
  let workers = $state(4);
  let minute = $state(6);
  const samples = $derived.by(() => {
    let waiting = 0;
    return arrivals.map((incoming, index) => {
      const start = waiting;
      const done = Math.min(workers, start + incoming);
      waiting += incoming - done;
      return {
        label: "12:" + String(index + 1).padStart(2, "0"),
        value: waiting, start, incoming, done,
        annotation: waiting > 8 ? (waiting - 8) + " over limit" : "Within limit",
      };
    });
  });
  const peak = $derived(Math.max(...samples.map(p => p.value)));
  const selected = $derived(samples[minute]);
</script>

<Frame label="Jobs waiting at the end of each minute">
  {#snippet header()}
    <Toolbar>
      <NumberField label="Workers" bind:value={workers} min={1} max={10}/>
      {#snippet end()}
        <span class="peak">Peak queue <strong><Counter value={peak} digits={2}/></strong></span>
      {/snippet}
    </Toolbar>
  {/snippet}
  <BarChart blocks points={samples} label="Queue size by minute" unit="waiting" limit={8} max={Math.max(16, peak)} bind:active={minute}/>
  {#snippet footer()}
    <div class="calculation">
      {selected.start} carried over + {selected.incoming} new − {selected.done} finished = <strong>{selected.value} waiting</strong>
    </div>
    <div class="answer">Five workers leave a peak of ten jobs waiting. Six bring it down to seven.</div>
  {/snippet}
</Frame>

<style>
  .calculation { font-size: var(--text-label); color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .answer { display: none; }
  @media (scripting: none), print { .answer { display: block; margin-top: 8px; } }
  .peak { color: var(--muted); }
  .peak strong { margin-left: 4px; color: var(--ink); font-size: var(--text-lead); }
</style>
