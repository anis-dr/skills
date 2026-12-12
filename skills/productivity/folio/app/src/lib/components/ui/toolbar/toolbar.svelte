<script lang="ts">
  import type { Snippet } from "svelte";

  let { children, end, label, class: className = "" }: {
    children: Snippet;
    end?: Snippet;
    label?: string;
    class?: string;
  } = $props();
</script>

<div data-slot="toolbar" class={className} role={label ? "group" : undefined} aria-label={label}>
  {@render children()}
  {#if end}<div class="end">{@render end()}</div>{/if}
</div>

<style>
  [data-slot="toolbar"], .end { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
  [data-slot="toolbar"] { column-gap: 12px; font-size: var(--text-label); }
  .end { margin-inline-start: auto; }
</style>
