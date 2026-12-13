<script lang="ts">
  import { onDestroy } from "svelte";
  import { Button } from "$ui/button";
  import SystemsTicket from "./SystemsTicket.svelte";
  import { buyers, opening, replay, type Policy } from "./SystemsBooking";

  let { policy }: { policy: Policy } = $props();
  // Both screens read the same empty seat. Nia's request reaches the server first in both runs.
  const history = $derived(replay(opening, policy));
  const before = $derived(history[2]);
  const after = $derived(history[history.length - 1]);
  const result = $derived(after.kiosks.Sol.outcome === "Ticket"
    ? "Two tickets for 12A. Only Sol is on the passenger list."
    : "Nia has the only ticket. Sol sees that 12A is taken.");
  let phase = $state<"ready" | "pending" | "done">("ready");
  let timer: ReturnType<typeof setTimeout>;
  function book() {
    if (phase === "done") {
      phase = "ready";
      return;
    }
    if (phase !== "ready") return;
    phase = "pending";
    timer = setTimeout(() => phase = "done", 650);
  }
  onDestroy(() => clearTimeout(timer));
</script>

<section class="race" data-booking={policy} aria-label={policy === "checked" ? "Booking with a seat check" : "Booking from the seat map"}>
  <div class="live">
    <div class="screens">
      {#each buyers as buyer}
        <SystemsTicket {buyer} kiosk={(phase === "done" ? after : before).kiosks[buyer]} pending={phase === "pending"}/>
      {/each}
    </div>
    <div class="actions">
      <div class="result" aria-live="polite">
        <span aria-hidden={phase !== "ready"}>{policy === "blind" ? "Will they both get a ticket?" : "Can they still get two tickets?"}</span>
        <span aria-hidden={phase !== "pending"}>Both requests are on their way.</span>
        <span aria-hidden={phase !== "done"}>{result}</span>
      </div>
      <Button size="lg" class="w-44" variant={phase === "done" ? "outline" : "default"}
        disabled={phase === "pending"} onclick={book}>
        {phase === "done" ? "Start over" : "Book at the same time"}
      </Button>
    </div>
  </div>
  <div class="static">
    <div class="screens">
      {#each buyers as buyer}<SystemsTicket {buyer} kiosk={after.kiosks[buyer]} pending={false}/>{/each}
    </div>
    <div>{result}</div>
  </div>
</section>

<style>
  .race { container-type: inline-size; margin-block: 24px; font: 400 var(--text-small)/1.45 var(--sans); }
  .screens { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: clamp(10px, 3cqi, 18px); }
  .actions { display: grid; grid-template-columns: 1fr auto; gap: 14px; align-items: center; margin-top: 16px; }
  .result { display: grid; color: var(--ink-2); text-wrap: pretty; }
  .result span { grid-area: 1 / 1; align-self: center; }
  [aria-hidden="true"] { visibility: hidden; }
  .static { display: none; }
  @container (max-width: 480px) {
    .actions { grid-template-columns: 1fr; gap: 10px; margin-top: 12px; }
    .actions :global(button) { width: 100%; }
  }
  @media (scripting: none), print {
    .live { display: none; }
    .static { display: grid; gap: 12px; }
  }
</style>
