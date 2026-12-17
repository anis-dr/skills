<script lang="ts">
  import Clock from "@lucide/svelte/icons/clock";
  import Check from "@lucide/svelte/icons/check";
  import CheckCheck from "@lucide/svelte/icons/check-check";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";
  import { draft } from "./SendModel";

  const legs = [
    { start: 0, end: 1.3, from: 74, to: 176, note: "Mina’s phone sends the copy in her outbox." },
    { start: 1.3, end: 2.6, from: 176, to: 74, note: "The server saves the message and sends a receipt." },
    { start: 2.6, end: 4, from: 256, to: 358, note: "One check. The server forwards the message to Theo." },
    { start: 4, end: 5, from: 358, to: 256, note: "Theo’s phone has the message. It sends a receipt back." },
    { start: 5, end: 6, from: 176, to: 74, note: "The server passes Theo’s receipt on to Mina." },
  ];
  const delivered = "Two checks. Theo’s phone has it, even if he hasn’t read it.";
  const duration = legs[legs.length - 1].end;
  let time = $state(duration);
  const leg = $derived(legs.find(l => time >= l.start && time < l.end));
  const stored = $derived(time >= legs[0].end);
  const received = $derived(time >= legs[2].end);
  const status = (t: number) => t >= duration ? "Delivered" : t >= legs[1].end ? "Sent" : "Sending";
</script>

{#snippet handset(x: number, incoming: boolean)}
  {@const lit = !incoming || received}
  <g transform={"translate(" + x + " 10)"} class:lit>
    <rect class="case" width="60" height="108" rx="11"/>
    <rect x="5" y="6" width="50" height="96" rx="7" class="glass"/>
    <path d="M23 12h14M21 96h18" stroke-linecap="round" stroke-width="3"/>
    <path d="M12 24h21v12H12ZM13 29h12" class="faint"/>
    <g transform={incoming ? "translate(11 46)" : "translate(18 46)"}>
      <path d="M0 0h31v24H0Z" class="bubble" class:filled={lit}/>
      {#if lit}<path d="M6 8h19M6 14h11"/>{/if}
    </g>
    {#if lit}<path d="M12 86h36" class="faint"/>{/if}
  </g>
{/snippet}

<section data-send="timeline" aria-label="Mina’s conversation with Theo">
  <Frame>
    <div class="chat">
      <div class="message incoming"><b>Theo</b>Where are you?</div>
      <div class="message outgoing">
        {draft.text}
        <span class="receipt" aria-label={status(time)} role="img">
          {#if time === duration}<CheckCheck size={17}/>{:else if time >= legs[1].end}<Check size={17}/>{:else}<Clock size={15}/>{/if}
        </span>
      </div>
    </div>
    <div class="network" aria-hidden="true">
      <svg viewBox="0 0 432 128" fill="none" stroke="currentColor" stroke-width="1.5">
        <path class="faint" d="M74 49H176M256 49H358M74 81H176M256 81H358"/>
        <path class="faint" d="M161 45l5 4-5 4M343 45l5 4-5 4M89 77l-5 4 5 4M271 77l-5 4 5 4"/>
        {@render handset(14, false)}
        {@render handset(358, true)}
        <g transform="translate(176 24)" class:lit={stored}>
          {#each [0, 28, 56] as y}
            <g transform={"translate(0 " + y + ")"}>
              <rect width="80" height="24" rx="4" class="case"/>
              <path d="M53 7v10m5-10v10m5-10v10m5-10v10" class="faint"/>
              <circle cx="11" cy="12" r="2.5" fill="currentColor"/>
              {#if y === 28 && stored}<path d="M21 9h23m-23 6h16" stroke-width="2.5"/>{/if}
            </g>
          {/each}
        </g>
        {#if leg}
          {@const reply = leg.to < leg.from}
          {@const progress = (time - leg.start) / (leg.end - leg.start)}
          {@const x = leg.from + (leg.to - leg.from) * progress}
          {@const y = reply ? 81 : 49}
          <g class="transfer" class:reply>
            <path d={`M${leg.from} ${y}H${x}`} stroke-width="2.5"/>
            <g transform={`translate(${x} ${y})`} class="packet">
              {#if reply}
                <rect x="-10" y="-10" width="20" height="20" rx="10" class="case"/>
                <path d="M-5 0l3 3 7-7" stroke-width="2.5"/>
              {:else}
                <rect x="-13" y="-9" width="26" height="18" rx="2" class="case"/>
                <path d="M-12-7L0 2 12-7"/>
              {/if}
            </g>
          </g>
        {/if}
      </svg>
      <div class="devices"><span>Mina</span><span>Server</span><span>Theo</span></div>
    </div>
    {#snippet footer()}
      <Playback autoplay loop {duration} step={.5} bind:value={time} label="Message delivery" format={status}/>
      <div class="send-note" aria-live="polite">
        {#each legs as item}<span aria-hidden={item !== leg}>{item.note}</span>{/each}
        <span aria-hidden={!!leg}>{delivered}</span>
      </div>
    {/snippet}
  </Frame>
</section>

<style>
  .chat { display: grid; gap: 10px; padding-bottom: 18px; font-size: var(--text-body); }
  .incoming b { display: block; margin-bottom: 1px; font-size: var(--text-label); font-weight: 600; color: var(--ink-2); }
  .receipt { display: inline-flex; justify-content: end; width: 18px; vertical-align: -.18em; margin-left: 4px; color: var(--ink-2); }
  .network { margin-inline: auto; border-top: 1px solid var(--line); padding-top: 14px; color: var(--ink-2); }
  svg { width: 100%; display: block; max-width: 496px; margin: auto; }
  .case { fill: var(--paper); stroke-width: 2; }
  .glass { fill: var(--grey-bg); stroke: var(--line); }
  .faint { stroke: var(--muted); }
  .bubble { stroke-dasharray: 3 3; }
  .filled { stroke-dasharray: none; fill: var(--success-bg); }
  .lit, .reply { color: var(--success); }
  .transfer:not(.reply) { color: var(--blue); }
  .devices { display: flex; justify-content: space-between; max-width: 496px; margin: 5px auto 0; font: 500 var(--text-label)/1.4 var(--mono); }
  .devices span { width: 20.37%; text-align: center; }
</style>
