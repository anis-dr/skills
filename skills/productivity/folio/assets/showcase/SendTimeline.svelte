<script lang="ts">
  import Clock from "@lucide/svelte/icons/clock";
  import Check from "@lucide/svelte/icons/check";
  import CheckCheck from "@lucide/svelte/icons/check-check";
  import { Frame } from "$ui/frame";
  import { Playback } from "$ui/playback";
  import { draft } from "./SendModel";

  const stages = [
    { status: "Sending", icon: Clock, note: "Only Mina’s phone has the reply." },
    { status: "Sent", icon: Check, note: "The server saved a copy." },
    { status: "Delivered", icon: CheckCheck, note: "The reply reached Theo’s phone." }
  ];
  // Give each state equal reading time. These are illustrative beats, not network timings.
  const stageAt = (seconds: number) => stages[Math.min(Math.floor(seconds / 2), stages.length - 1)];
  let elapsed = $state(0);
  const current = $derived(stageAt(elapsed));
</script>

<section data-send="timeline" aria-label="Mina’s conversation with Theo">
  <Frame>
    <div class="chat">
      <div class="message incoming"><b>Theo</b>Where are you?</div>
      <div class="message outgoing">
        {draft.text}
        <span class="receipt" aria-label={current.status} role="img">
          <current.icon size={16} strokeWidth={2} aria-hidden="true"/>
        </span>
        <span class="static"><CheckCheck size={16}/> Delivered</span>
      </div>
    </div>
    {#snippet footer()}
      <Playback duration={6} bind:value={elapsed} label="Message delivery" format={time => stageAt(time).status}/>
      <div class="send-note" aria-live="polite">
        {#each stages as stage}<span aria-hidden={stage !== current}>{stage.note}</span>{/each}
      </div>
      <div class="static">The reply reached Theo’s phone. He may still have it in his pocket.</div>
    {/snippet}
  </Frame>
</section>

<style>
  .chat { display: grid; gap: 14px; padding-block: 6px; font-size: 1rem; }
  .incoming b { display: block; margin-bottom: 1px; font-size: var(--text-label); font-weight: 600; color: var(--ink-2); }
  .receipt { display: inline-flex; justify-content: end; width: 18px; vertical-align: -.18em; margin-left: 5px; color: var(--ink-2); }
  .static { display: none; }
  @media (scripting: none), print {
    .receipt, .send-note { display: none; }
    .static { display: block; color: var(--ink-2); }
    .outgoing .static { display: flex; gap: 4px; align-items: center; justify-content: end; font-size: var(--text-caption); }
  }
</style>
