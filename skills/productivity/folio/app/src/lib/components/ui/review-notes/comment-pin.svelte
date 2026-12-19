<script lang="ts">
  let { number, onPage = false }: { number: number; onPage?: boolean } = $props();
</script>

<span aria-hidden="true" class:on-page={onPage}>{number}</span>

<style>
  span {
    display: inline-grid;
    place-items: center;
    flex: none;
    min-width: 23px;
    height: 23px;
    padding: 0 5px;
    border-radius: 14px 14px 14px 4px;
    font: 600 12px/1 var(--sans);
    font-variant-numeric: tabular-nums;
    color: var(--blue);
    background: var(--blue-bg);
  }
  .on-page {
    min-width: 28px;
    height: 28px;
    border: 2px solid var(--paper);
    font-size: 13px;
    background: var(--blue);
    color: var(--on-accent);
    box-shadow: 0 1px 2px #0002, 0 3px 8px #0002;
  }
  :global([data-pin][aria-expanded="true"]) .on-page { outline: 2px solid var(--blue); }
  @media (prefers-reduced-motion: no-preference) and (hover: hover) {
    .on-page { transition: transform var(--dur-short) ease-out; transform-origin: bottom left; }
    :global([data-pin]:hover) .on-page { transform: scale(1.1); }
  }
</style>
