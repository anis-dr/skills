<script lang="ts">
  import type { Snippet } from "svelte";

  let { first, second, labels, readouts, compact = false }: {
    first: Snippet; second: Snippet; labels: readonly [string, string];
    readouts?: readonly [string, string]; compact?: boolean;
  } = $props();
</script>

<div data-slot="compare">
  <div class="pair" class:compact>
    {#each [first, second] as pane, index}
      <div class="pane">
        <div class="label">
          {labels[index]}
          {#if readouts}<strong>{readouts[index]}</strong>{/if}
        </div>
        <div>{@render pane()}</div>
      </div>
    {/each}
  </div>
</div>

<style>
  [data-slot="compare"] { container-type: inline-size; }
  .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pane {
    display: grid; grid-row: span 2; grid-template-rows: subgrid; grid-template-columns: minmax(0, 1fr);
    padding: var(--panel-inset); min-width: 0; gap: 14px;
  }
  .pane + .pane { border-left: 1px solid var(--line); }
  .label {
    display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 2px 8px;
    color: var(--ink); font: 600 var(--text-small)/1.4 var(--sans);
  }
  .label:has(strong) { border-bottom: 1px solid var(--line); padding-bottom: 10px; }
  strong { font: 500 var(--text-lead)/1.3 var(--mono); letter-spacing: -.04em; }
  @container (max-width: 540px) {
    .pair:not(.compact) { grid-template-columns: minmax(0, 1fr); }
    .pair:not(.compact) .pane + .pane { border-left: 0; border-top: 1px solid var(--line); }
    .compact .pane { padding: 14px 10px; }
    .compact strong { width: 100%; font-size: var(--text-body); }
  }
</style>
