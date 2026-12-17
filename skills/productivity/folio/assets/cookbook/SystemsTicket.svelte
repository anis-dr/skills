<script lang="ts">
  import Check from "@lucide/svelte/icons/check";
  import type { Buyer, Kiosk } from "./SystemsBooking";

  let { buyer, kiosk, pending }: { buyer: Buyer; kiosk: Kiosk; pending: boolean } = $props();
  const issued = $derived(kiosk.outcome === "Ticket");
  const taken = $derived(kiosk.outcome === "Conflict" || kiosk.outcome === "Sold");
</script>

<div class="screen" class:issued class:taken role="group" aria-label={buyer + "’s screen"}>
  <div class="booking">
    <div class="passenger">
      <svg viewBox="0 0 32 28" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.5">
        <rect x="5" y="2" width="22" height="18" rx="5"/>
        <path d="M5 13h22M16 3v10M11 20l-5 6m15-6 5 6M9 23h14"/>
        <path d="M9 16.5h3m8 0h3" stroke-width="2.5"/>
      </svg>
      <b>{buyer}</b>
    </div>
    <span class="seat"><small>Seat</small>12A</span>
  </div>
  <div class="status">
    {#if issued}<Check size={16} aria-hidden="true"/>Ticket issued
    {:else if taken}Seat taken
    {:else if pending}Booking…
    {:else}Available{/if}
  </div>
</div>

<style>
  .screen {
    border: 1px solid var(--line); background: var(--paper); border-radius: var(--radius);
    min-width: 0; overflow: hidden; border-top: 3px solid var(--ink-2);
    mask: radial-gradient(circle at left calc(100% - 42px), transparent 4px, black 5px) left / 51% 100% no-repeat,
          radial-gradient(circle at right calc(100% - 42px), transparent 4px, black 5px) right / 51% 100% no-repeat;
  }
  .booking, .status { display: flex; align-items: center; gap: 6px; padding-inline: var(--panel-inset); }
  .booking { justify-content: space-between; padding-block: 16px; font-size: 1.0625rem; }
  .passenger { display: flex; align-items: center; gap: 8px; }
  svg { height: 22px; color: var(--ink-2); }
  .screen.issued { border-top-color: var(--success); }
  .screen.taken { border-top-color: var(--warning); }
  b { font-weight: 550; }
  .seat { display: grid; justify-items: end; font: 550 1.375rem/1.2 var(--mono); letter-spacing: -.04em; }
  small { font: 400 var(--text-label)/1.45 var(--sans); color: var(--muted); letter-spacing: normal; }
  .status {
    font: 500 var(--text-small)/20px var(--sans); color: var(--ink-2);
    padding-block: 11px; border-top: 1px dashed var(--line);
  }
  .issued .status { background: var(--success-bg); color: var(--success); }
  .taken .status { background: var(--warning-bg); color: var(--warning); }
  .issued .status::after {
    content: ""; margin-left: auto; height: 17px; width: 34px;
    background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px, currentColor 4px 5px, transparent 5px 7px);
  }
  @container (max-width: 480px) {
    .issued .status::after { display: none; }
    .booking { flex-direction: column; align-items: start; gap: 10px; }
    .seat { display: flex; align-items: baseline; gap: 6px; font-size: 1.25rem; }
    .booking, .status { padding-inline: clamp(10px, 4cqi, 16px); }
    .status { font-size: var(--text-label); }
  }
</style>
