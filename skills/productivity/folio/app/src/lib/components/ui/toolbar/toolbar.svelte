<script lang="ts">
  import { Toolbar } from "@ui-sdk/svelte/toolbar";
  import type { Snippet } from "svelte";

  let { children, end, label, class: className = "" }: {
    children: Snippet;
    end?: Snippet;
    label?: string;
    class?: string;
  } = $props();
</script>

{#snippet contents()}
  {@render children()}
  {#if end}<div class="end">{@render end()}</div>{/if}
{/snippet}

{#if label}
  <Toolbar aria-label={label} class={"folio-tools " + className}>{@render contents()}</Toolbar>
{:else}
  <div class={"folio-tools " + className}>{@render contents()}</div>
{/if}

<style>
  :global(.folio-tools), .end { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
  :global(.folio-tools) { column-gap: 12px; background: transparent; border: 0; padding: 0; font-size: var(--text-label); }
  .end { margin-inline-start: auto; }
</style>
