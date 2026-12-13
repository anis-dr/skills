<script lang="ts">
  import type { Snippet } from "svelte";
  import { Button } from "../button";

  type Step = { line: number; text: string; result?: string; failed?: boolean };

  let { code, steps, step = $bindable(0), label = "Execution trace", controls = true, snapshot }: {
    code: string;
    steps: readonly Step[];
    step?: number;
    label?: string;
    controls?: boolean;
    snapshot?: Snippet<[index: number]>;
  } = $props();

  const lines = $derived(code.trimEnd().split(/\r?\n/));
  const index = $derived(Math.max(0, Math.min(step, steps.length - 1)));
  const current = $derived(steps[index]);
</script>

<div data-slot="execution-trace" role="group" aria-label={label} class:failed={current?.failed}>
  {#if steps.length > 1 && controls}
    <div class="navigation">
      <span>Step {index + 1} of {steps.length}</span>
      <Button variant="ghost" disabled={!index} onclick={() => step = index - 1}>Back</Button>
      <Button variant="outline" onclick={() => step = (index + 1) % steps.length}>
        {index + 1 === steps.length ? "Restart" : "Next"}
      </Button>
    </div>
  {/if}
  <div class="source">
    {#each lines as line, i}
      <div class="line" class:active={current?.line === i + 1}>
        <span aria-hidden="true">{i + 1}</span>
        <span class="code">{line}</span>
      </div>
    {/each}
  </div>
  {#if current}
    <div class="notes">
      {#each steps as item, i}
        <div class:visible={index === i}>
          {#if item.result}<b>{item.result}</b>{/if}{item.text}
        </div>
      {/each}
    </div>
    {@render snapshot?.(index)}
  {/if}
</div>

<style>
  [data-slot="execution-trace"] {
    --accent: var(--blue); --highlight: var(--blue-bg);
    display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr);
    font: 400 var(--text-small)/1.5 var(--sans); color: var(--ink-2);
  }
  [data-slot="execution-trace"].failed { --accent: var(--red); --highlight: var(--red-bg); }
  .navigation { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .navigation > span { margin-right: auto; font-size: var(--text-label); color: var(--muted); font-variant-numeric: tabular-nums; }
  .navigation :global(button:last-child) { min-width: 5rem; }
  .source { display: grid; grid-template-columns: max-content minmax(0, 1fr); font: var(--text-label)/1.6 var(--mono); }
  .line {
    display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; gap: 12px;
    padding: 4px 10px; border-radius: 6px;
  }
  .line > span:first-child { color: var(--muted); text-align: right; user-select: none; }
  .code { white-space: pre-wrap; overflow-wrap: anywhere; }
  .line.active { color: var(--accent); background: var(--highlight); }
  .line.active > span { color: inherit; }
  .notes { display: grid; overflow-wrap: anywhere; }
  .notes > div { grid-area: 1/1; visibility: hidden; }
  .notes .visible { visibility: visible; }
  b { color: var(--accent); padding-right: .55em; font-weight: 550; }
  @media (scripting: none), print { .navigation { display: none; } }
</style>
