<script lang="ts" generics="T = undefined">
  import { untrack, type Snippet } from "svelte";
  import { Switch } from "../switch";

  let { labels, value, first, second, linked = $bindable(), onlinkchange, compact = false }: {
    labels: readonly [string, string]; value?: T;
    first: Snippet<[T, boolean]>; second: Snippet<[T, boolean]>;
    linked?: boolean; onlinkchange?: (connected: boolean) => void; compact?: boolean;
  } = $props();

  // Hold a copy so even nested edits to the live value leave the disconnected view intact.
  const connected = $derived(linked ?? true);
  let saved = $state.raw(untrack(() => $state.snapshot(value)) as T);
  $effect(() => {
    if (connected && (linked !== undefined || onlinkchange)) saved = $state.snapshot(value) as T;
  });
  function change(next: boolean) {
    linked = next;
    onlinkchange?.(next);
  }
</script>

<div data-slot="synced-views">
  {#if linked !== undefined || onlinkchange}
    <div class="connection">
      <span>Connection</span>
      <label><span>{connected ? "Online" : "Offline"}</span>
        <Switch checked={connected} onCheckedChange={change} aria-label={labels[1] + " online"}/>
      </label>
    </div>
  {/if}
  <div class="pair" class:compact>
    <div role="group" aria-label={labels[0]}>
      <div class="label">{labels[0]}</div>
      {@render first(value as T, connected)}
    </div>
    <div role="group" aria-label={labels[1]}>
      <div class="label">{labels[1]}</div>
      {@render second(connected ? value as T : saved, connected)}
    </div>
  </div>
</div>

<style>
  [data-slot="synced-views"] {
    container-type: inline-size; font: 400 var(--text-small)/1.45 var(--sans); color: var(--ink);
    border: 1px solid var(--line); border-radius: var(--radius); background: var(--paper);
  }
  .connection, label { display: flex; align-items: center; gap: 10px; }
  .connection {
    padding: 12px var(--panel-inset); justify-content: space-between; font-size: var(--text-label);
    border-radius: var(--radius) var(--radius) 0 0; background: var(--code-bg); border-bottom: 1px solid var(--line);
  }
  label { cursor: pointer; }
  .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pair > div { min-width: 0; padding: var(--panel-inset); }
  .pair > div + div { border-left: 1px solid var(--line); }
  .label { margin-bottom: 12px; color: var(--muted); font-size: var(--text-label); font-weight: 500; }
  @container (max-width: 520px) {
    .pair:not(.compact) { grid-template-columns: minmax(0, 1fr); }
    .pair:not(.compact) > div + div { border-left: 0; border-top: 1px solid var(--line); }
    .compact > div { padding: 12px; }
    .label { margin-bottom: 8px; }
  }
  @media (scripting: none), print { .connection { display: none; } }
</style>
