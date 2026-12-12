<script lang="ts">
  import type { Snippet } from "svelte";
  let { title, children, value, class: className = "" }: {
    title: string; children?: Snippet; value?: string; class?: string;
  } = $props();
</script>

<div data-slot="inspector" class={className}>
  <div class="readout"><strong>{title}</strong>{#if value}<span>{value}</span>{/if}</div>
  {#if children}<div class="detail">{@render children()}</div>{/if}
</div>

<style>
  [data-slot="inspector"] { font-size: var(--text-label); color: var(--ink-2); line-height: 1.5; overflow-wrap: anywhere; }
  .readout { display: flex; align-items: baseline; gap: 4px 12px; justify-content: space-between; flex-wrap: wrap; font-variant-numeric: tabular-nums; }
  strong { font-weight: 600; color: var(--ink); }
  .detail { color: var(--muted); margin-top: 4px; }
</style>
