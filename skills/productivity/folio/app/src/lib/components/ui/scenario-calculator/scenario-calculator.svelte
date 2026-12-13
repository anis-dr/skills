<script lang="ts">
  import { NumberField } from "../number-field";
  import { Button } from "../button";

  type Input = { id: string; label: string; base: number; min: number; max: number; step?: number; unit?: string };
  type Metric = { id: string; label: string; format?: (value: number) => string };
  type Model = Record<string, number>;
  let { inputs, metrics, calculate, initial = {}, values = $bindable(initial), baseline = "Baseline", scenario = "Scenario" }: {
    inputs: readonly Input[]; metrics: readonly Metric[]; calculate: (inputs: Model) => Model;
    initial?: Model; values?: Model; baseline?: string; scenario?: string;
  } = $props();

  const defaults = $derived(Object.fromEntries(inputs.map(input => [input.id, input.base])));
  const current = $derived({ ...defaults, ...values });
  const changed = $derived(inputs.some(i => current[i.id] !== (initial[i.id] ?? i.base)));
  const before = $derived(calculate(defaults));
  const after = $derived(calculate(current));
</script>

<div data-slot="scenario-calculator">
  <div class="params">
    {#each inputs as input (input.id)}
      <NumberField label={input.label} min={input.min} max={input.max} step={input.step} unit={input.unit}
        value={current[input.id]} onchange={next => values = { ...values, [input.id]: next }}/>
    {/each}
  </div>
  <div class="baseline">
    <span>{baseline} · {inputs.map(i => i.label + " " + i.base + (i.unit ?? "")).join(", ")}</span>
    <span class="reset"><Button size="sm" variant="ghost" disabled={!changed} onclick={() => values = { ...initial }}>Reset</Button></span>
  </div>
  <div class="results">
    <div class="heading"><span></span><span>{baseline}</span><span>{scenario}</span></div>
    {#each metrics as metric (metric.id)}
      {@const a = before[metric.id]}
      {@const b = after[metric.id]}
      {@const format = metric.format ?? String}
      {@const max = Math.max(Math.abs(a), Math.abs(b)) || 1}
      <div class="metric">
        <span>{metric.label}</span>
        <span class="value">{format(a)}</span>
        <strong class="value">{format(b)}</strong>
        {#if a >= 0 && b >= 0}
          <div class="tracks" aria-hidden="true">
            <span style:width={a / max * 100 + "%"}></span>
            <span style:width={b / max * 100 + "%"}></span>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  [data-slot="scenario-calculator"] { color: var(--ink); font: 400 var(--text-label)/1.45 var(--sans); font-variant-numeric: tabular-nums; }
  .params { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 265px), 1fr)); gap: 10px 32px; }
  .baseline { display: flex; justify-content: space-between; align-items: center; gap: 10px; color: var(--muted); font-size: var(--text-caption); margin: 10px 0; }
  .results { display: grid; grid-template-columns: minmax(0, 1.5fr) repeat(2, minmax(0, 1fr)); gap: 0 10px; }
  .heading, .metric { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: baseline; overflow-wrap: anywhere; }
  .heading { color: var(--muted); font-size: var(--text-caption); padding-bottom: 6px; text-align: end; }
  .metric { padding: 10px 0; border-top: 1px solid var(--line); }
  .metric:last-child { padding-bottom: 0; }
  .value { color: var(--ink-2); text-align: end; font-size: var(--text-small); }
  strong.value { color: var(--blue); font-weight: 600; }
  .tracks { display: grid; grid-column: 1 / -1; gap: 3px; margin-top: 8px; }
  .tracks span { display: block; height: 4px; border-radius: 4px; background: var(--muted); opacity: .5; }
  .tracks span + span { background: var(--blue); opacity: 1; }
  @media (prefers-reduced-motion: no-preference) { .tracks span { transition: width var(--dur-medium) var(--ease-out); } }
  @media (scripting: none), print { .reset { display: none; } }
</style>
