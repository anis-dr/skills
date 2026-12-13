<script lang="ts" generics="Id extends string">
  import { Button } from "../button";

  let { lanes, onadvance, label = "Concurrent operations" }: {
    lanes: readonly { id: Id; label: string; status: string; action: string; disabled?: boolean }[];
    onadvance: (id: Id) => void;
    label?: string;
  } = $props();
</script>

<div data-slot="concurrent-execution" role="group" aria-label={label}>
  {#each lanes as lane (lane.id)}
    <div class="lane">
      <b>{lane.label}</b>
      <span>{lane.status}</span>
      <div class="action">
        <Button variant="outline" class="w-full h-auto min-h-9 py-2 whitespace-normal wrap-anywhere"
          aria-label={lane.label + " " + lane.action} disabled={lane.disabled}
          onclick={() => onadvance(lane.id)}>{lane.action}</Button>
      </div>
    </div>
  {/each}
</div>

<style>
  [data-slot="concurrent-execution"] {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.25rem), 1fr)); gap: 14px;
    font: 400 var(--text-label)/1.4 var(--sans); overflow-wrap: anywhere;
  }
  .lane { display: grid; grid-row: span 3; grid-template-rows: subgrid; gap: 3px; }
  b { font-weight: 550; color: var(--ink); }
  span { color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .action { display: flex; margin-top: 7px; }
  @media (scripting: none), print { .action { display: none; } }
</style>
