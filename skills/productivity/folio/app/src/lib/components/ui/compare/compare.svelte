<script lang="ts">
  import type { Snippet } from "svelte";

  let { first, second, labels }: {
    first: Snippet; second: Snippet; labels: readonly [string, string];
  } = $props();
</script>

<div data-slot="compare">
  <div class="pair">
    {#each [first, second] as pane, index}
      <div class="pane">
        <div class="label">{labels[index]}</div>
        <div>{@render pane()}</div>
      </div>
    {/each}
  </div>
</div>

<style>
  [data-slot="compare"] { container-type: inline-size; }
  .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pane { display: grid; grid-row: span 2; grid-template-rows: subgrid; padding: var(--panel-inset); min-width: 0; }
  .pane + .pane { border-left: 1px solid var(--line); }
  .label { color: var(--ink-2); font: 550 var(--text-small)/1.4 var(--sans); padding-bottom: 12px; }
  @container (max-width: 540px) {
    .pair { grid-template-columns: minmax(0, 1fr); }
    .pane + .pane { border-left: 0; border-top: 1px solid var(--line); }
  }
</style>
