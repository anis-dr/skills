<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";

  let { initial, value = $bindable(), preview, controls, label, result }: {
    initial: T;
    value?: T;
    preview: Snippet<[T]>;
    controls: Snippet<[T, (next: T) => void]>;
    label: string;
    result?: Snippet<[T]>;
  } = $props();

  const current = $derived(value === undefined ? initial : value);
  function change(next: T) { value = next; }
</script>

<div data-slot="feature-playground" role="group" aria-label={label}>
  <div class="output">{@render preview(current)}</div>
  <div class="tools">
    <div class="settings">{@render controls(current, change)}</div>
    <Button size="icon" variant="ghost" aria-label={"Reset " + label} title="Reset" onclick={() => change(initial)}>
      <RotateCcw/>
    </Button>
  </div>
  {#if result}<div class="result">{@render result(current)}</div>{/if}
</div>

<style>
  [data-slot="feature-playground"] {
    container-type: inline-size; background: var(--paper); border: 1px solid var(--line);
    border-radius: var(--radius); font: 400 var(--text-small)/1.45 var(--sans);
  }
  .output { border-radius: calc(var(--radius) - 1px) calc(var(--radius) - 1px) 0 0; overflow: clip; }
  .tools, .settings { display: flex; align-items: center; gap: 10px; }
  .tools { padding: 12px var(--panel-inset); border-top: 1px solid var(--line); }
  .settings { flex: 1; flex-wrap: wrap; min-width: 0; column-gap: 18px; }
  .result { padding: 12px var(--panel-inset); border-top: 1px solid var(--line); color: var(--muted); font-variant-numeric: tabular-nums; }
  @media (scripting: none), print {
    .tools { display: none; }
    .output:last-child { border-radius: inherit; }
  }
</style>
