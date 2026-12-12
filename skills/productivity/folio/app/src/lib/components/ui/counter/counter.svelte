<script lang="ts">
  let { value, precision = 0, digits = 1, unit = "" }: {
    value: number; precision?: number; digits?: number; unit?: string;
  } = $props();

  const text = $derived(value.toFixed(precision));
</script>

<span data-slot="counter" style:min-width={digits + (precision ? precision + 1 : 0) + "ch"}>
  {#each [...text] as char, i (text.length - i)}
    {#key char}<span class="digit">{char}</span>{/key}
  {/each}
  {#if unit}<span class="unit">{unit}</span>{/if}
</span>

<style>
  [data-slot="counter"] { display: inline-flex; align-items: baseline; justify-content: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .unit { margin-left: .24em; }
  @media (prefers-reduced-motion: no-preference) {
    .digit { transition: transform var(--dur-medium) var(--ease-out), opacity var(--dur-short); }
    @starting-style { .digit { opacity: .3; transform: translateY(.22em); } }
  }
</style>
