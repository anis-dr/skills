<script lang="ts">
  import { Segmented } from "$ui/segmented";
  import SystemsTicket from "./SystemsTicket.svelte";
  import { buyers, replay, type Buyer } from "./SystemsBooking";

  const options = buyers.map(name => ({ value: name, label: name }));
  let first = $state<Buyer>("Sol");
  const booking = $derived.by(() => {
    const second = first === "Nia" ? "Sol" : "Nia";
    // Both phones see the free seat before the server handles either sale.
    const history = replay([...buyers, first, second], "checked");
    return history[history.length - 1];
  });
</script>

<section data-booking="order" aria-label="Booking order">
  <div class="choice">
    <span>Arrives first</span>
    <Segmented label="Whose request arrives first?" {options} bind:value={first}/>
  </div>
  <div class="screens" aria-live="polite">
    {#each buyers as buyer}
      <SystemsTicket {buyer} kiosk={booking.kiosks[buyer]} pending={false}/>
    {/each}
  </div>
</section>

<style>
  section { container-type: inline-size; margin-block: 24px; }
  .choice {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    margin-bottom: 12px; font: 500 var(--text-small)/1.45 var(--sans); color: var(--ink-2);
  }
  .choice :global([data-slot="segmented-control-item"]) { min-width: 4rem; }
  .screens { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: clamp(10px, 3cqi, 18px); }
  @media (scripting: none), print { .choice { display: none; } }
</style>
