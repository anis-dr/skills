<script lang="ts">
  import type { Snippet } from "svelte";

  let { children, header, footer, inset = true, label, class: className = "" }: {
    children: Snippet;
    header?: Snippet;
    footer?: Snippet;
    inset?: boolean;
    label?: string;
    class?: string;
  } = $props();
</script>

<div data-slot="frame" class={className} role={label ? "group" : undefined} aria-label={label}>
  {#if header}<div class="header">{@render header()}</div>{/if}
  <div class="body" class:inset>{@render children()}</div>
  {#if footer}<div class="footer">{@render footer()}</div>{/if}
</div>

<style>
  [data-slot="frame"] {
    --inset: var(--panel-inset);
    background: var(--paper);
    border-radius: var(--radius);
    border: 1px solid var(--line);
    box-shadow: 0 1px 2px rgb(0 0 0 / .05);
    font: 400 var(--text-small)/1.45 var(--sans);
    color: var(--ink);
    min-width: 0;
    container-type: inline-size;
  }
  .header, .footer { padding: 12px var(--inset); background: var(--code-bg); }
  .header { border-bottom: 1px solid var(--line); }
  .footer { border-top: 1px solid var(--line); }
  .inset { padding: var(--inset); }
  [data-slot="frame"] > :first-child { border-start-start-radius: inherit; border-start-end-radius: inherit; }
  [data-slot="frame"] > :last-child { border-end-start-radius: inherit; border-end-end-radius: inherit; }
</style>
