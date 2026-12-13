<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import type { Buyer, Kiosk } from "./SystemsBooking";

  let { buyer, kiosk, pending }: { buyer: Buyer; kiosk: Kiosk; pending: boolean } = $props();
  const issued = $derived(kiosk.outcome === "Ticket");
  const taken = $derived(kiosk.outcome === "Conflict" || kiosk.outcome === "Sold");
</script>

<div class="screen" role="group" aria-label={buyer + "’s screen"}>
  <div class="booking">
    <b>{buyer}</b>
    <span class="seat"><small>Seat</small>12A</span>
  </div>
  <div class="status" class:issued class:taken>
    {#if issued}<Check size={16} aria-hidden="true"/>Ticket issued
    {:else if taken}Seat taken
    {:else if pending}Booking…
    {:else}Available{/if}
  </div>
</div>

<style>
  .screen {
    border: 1px solid var(--line); background: var(--paper); border-radius: var(--radius);
    min-width: 0; overflow: hidden;
  }
  .booking, .status { display: flex; align-items: center; gap: 6px; padding-inline: var(--panel-inset); }
  .booking { justify-content: space-between; padding-block: 16px; font-size: 1.0625rem; }
  b { font-weight: 550; }
  .seat { display: grid; justify-items: end; font: 550 1.375rem/1.2 var(--mono); letter-spacing: -.04em; }
  small { font: 400 var(--text-label)/1.45 var(--sans); color: var(--muted); letter-spacing: normal; }
  .status {
    font: 500 var(--text-small)/20px var(--sans); color: var(--ink-2);
    padding-block: 11px; border-top: 1px dashed var(--line);
  }
  .issued { background: var(--success-bg); color: var(--success); }
  .taken { background: var(--warning-bg); color: var(--warning); }
  @container (max-width: 480px) {
    .booking { flex-direction: column; align-items: start; gap: 10px; }
    .seat { display: flex; align-items: baseline; gap: 6px; font-size: 1.25rem; }
    .booking, .status { padding-inline: clamp(10px, 4cqi, 16px); }
    .status { font-size: var(--text-label); }
  }
</style>
