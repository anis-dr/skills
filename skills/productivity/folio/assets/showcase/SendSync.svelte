<script lang="ts">
  import { Button } from "$ui/button";
  import { SyncedViews } from "$ui/synced-views";
  import { sync, thread } from "./SendModel";

  const actions = ["Reconnect", "Fill the gap", "Start over"];
  const notes = [
    "Neither message has reached Theo yet.",
    "Theo gets the correction. Where’s the first message?",
    "Theo gets the missing message and keeps one copy of the correction."
  ];
  let step = $state(0);
  // Compare the two catch-up rules against the identical out-of-order arrival.
  const received = $derived(sync(step));
</script>

<section data-send="sync" aria-label="What Theo sees when his phone reconnects">
  <SyncedViews labels={["Mina’s phone", "Theo’s phone"]}>
    {#snippet first()}
      <div class="thread">
        {#each thread as message}<div class="message outgoing">{message.text}</div>{/each}
      </div>
    {/snippet}
    {#snippet second()}
      <div class="thread" aria-live="polite">
        {#each thread as message}
          {#if received.inbox.has(message.seq) && message.seq <= received.cursor}
            <div class="message">{message.text}</div>
          {/if}
        {/each}
        {#if step === 0}<div class="offline">Offline</div>{/if}
      </div>
    {/snippet}
  </SyncedViews>
  <div class="actions">
    <Button size="lg" class="w-28" onclick={() => step = (step + 1) % actions.length}>{actions[step]}</Button>
    <div class="send-note" aria-live="polite">
      {#each notes as text, index}<span aria-hidden={index !== step}>{text}</span>{/each}
    </div>
  </div>
</section>

<style>
  .thread { display: grid; grid-template-rows: repeat(2, minmax(calc(1.45em + 18px), auto)); gap: 6px; }
  .offline { color: var(--muted); align-self: center; }
  .offline { grid-row: 1 / 3; }
  .actions { margin-top: 14px; display: flex; gap: 16px; align-items: center; }
  .send-note { margin: 0; }
  @media (max-width: 550px) {
    .actions { align-items: start; flex-direction: column; gap: 10px; }
  }
  @media (scripting: none), print { .actions { display: none; } }
</style>
