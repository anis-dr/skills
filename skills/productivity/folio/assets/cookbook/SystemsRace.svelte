<script lang="ts">
  import { Playback } from "$ui/playback";
  import SystemsTicket from "./SystemsTicket.svelte";
  import { buyers, opening, replay, type Policy } from "./SystemsBooking";

  let { policy }: { policy: Policy } = $props();
  const history = $derived(replay(opening, policy));
  const arrivals = [1.25, 3.25];
  const returnTime = 1.25;
  const duration = arrivals[1] + returnTime;
  let time = $state(0);
  const writes = $derived(arrivals.filter(at => time >= at).length);
  const seat = $derived(history[2 + writes].seat);
  const checked = $derived(policy === "checked");
  const result = $derived(checked
    ? "Nia has the only ticket. Sol sees that 12A is taken."
    : "Two tickets for 12A. Only Sol is on the passenger list.");
  const notes = $derived([
    checked ? "Can they still get two tickets?" : "Will they both get a ticket?",
    "Both phones saw an empty seat. Nia’s request is ahead.",
    "The passenger list now says Nia. Sol’s phone still expects an empty seat.",
    checked ? "The server checks the seat again and refuses Sol’s request." : "Sol replaces Nia on the list. Nia keeps her ticket.",
    result
  ]);
  const note = $derived(time === 0 ? 0 : time === duration ? 4 : writes + 1);
  const clock = (value: number) => value.toFixed(1) + " s";
</script>

<section class="race" data-booking={policy} aria-label={checked ? "Booking with a seat check" : "Booking from the seat map"}>
  <div class="live">
    <div class="screens">
      {#each buyers as buyer, i (buyer)}
        {@const arrival = arrivals[i]}
        {@const progress = Math.min(1, time / arrival)}
        {@const returning = time >= arrival}
        {@const reply = Math.min(1, (time - arrival) / returnTime)}
        {@const ready = reply >= 1}
        {@const kiosk = history[ready ? 3 + i : 2].kiosks[buyer]}
        <div class="lane">
          <SystemsTicket {buyer} {kiosk} pending={time > 0 && !ready}/>
          <div class="link" aria-hidden="true" class:reply={returning} class:refused={checked && i === 1 && returning}>
            {#if time > 0 && !ready}
              <span style:top={(returning ? 1 - reply : progress) * 100 + "%"}>
                {returning ? (checked && i === 1 ? "Taken" : "Ticket") : buyer}
              </span>
            {/if}
          </div>
        </div>
      {/each}
    </div>
    <div class="manifest">
      <div class="title">Passenger list <span>v{seat.version}</span></div>
      <div class="entry">
        <b>12A</b>
        <div class="owner">
          {#if writes === 2 && !checked}<s>Nia</s>{/if}
          <strong class:occupied={seat.owner}>{seat.owner ?? "Free"}</strong>
        </div>
      </div>
    </div>
    <div class="actions">
      <Playback {duration} bind:value={time} startLabel="Book" label={checked ? "Booking with check" : "Booking without check"} format={clock}/>
      <div class="result" aria-live="polite">
        {#each notes as text, i}<span aria-hidden={i !== note}>{text}</span>{/each}
      </div>
    </div>
  </div>
  <div class="static">
    <div class="screens">
      {#each buyers as buyer (buyer)}<SystemsTicket {buyer} kiosk={history[4].kiosks[buyer]} pending={false}/>{/each}
    </div>
    <div>{result}</div>
  </div>
</section>

<style>
  .race { container-type: inline-size; margin-block: 24px; font: 400 var(--text-small)/1.45 var(--sans); }
  .screens { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: clamp(10px, 3cqi, 18px); }
  .link {
    position: relative; width: 1px; height: 72px; margin: 0 auto; color: var(--blue);
    background: color-mix(in srgb, var(--ink) 36%, var(--paper));
  }
  .link::before, .link::after {
    content: ""; position: absolute; width: 7px; height: 7px; left: -3px; top: -3px;
    border: 1px solid var(--muted); background: var(--paper); border-radius: 50%;
  }
  .link::after { top: auto; bottom: -3px; }
  .link.reply { color: var(--success); }
  .link.refused { color: var(--warning); }
  .link span {
    position: absolute; left: 50%; transform: translate(-50%, -50%); z-index: 1; padding: 2px 9px;
    background: var(--paper); border: 1px solid currentColor; border-radius: 4px;
    font: 500 var(--text-label)/1.45 var(--mono); box-shadow: 0 2px 0 var(--line);
  }
  .manifest { border: 1px solid var(--input); border-radius: 8px; overflow: hidden; }
  .title, .entry, .owner { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
  .title { background: var(--grey-bg); padding: 8px 14px; color: var(--ink-2); font-weight: 550; font-size: var(--text-label); }
  .title span, .entry { font-family: var(--mono); }
  .entry { padding: 10px 14px; border-top: 1px solid var(--line); font-size: var(--text-body); }
  s { color: var(--muted); }
  .occupied { color: var(--success); }
  .actions { margin-top: 14px; }
  .result { margin-top: 8px; display: grid; color: var(--ink-2); text-wrap: pretty; }
  .result span { grid-area: 1 / 1; }
  .result [aria-hidden="true"] { visibility: hidden; }
  .static { display: none; }
  @media (scripting: none), print { .live { display: none; } .static { display: grid; gap: 12px; } }
</style>
