<script lang="ts">
  import { FailureInjection } from "$ui/failure-injection";
  import { Frame } from "$ui/frame";
  import { draft } from "./SendModel";

  const failures = [
    { value: "request", label: "Lost request", phone: "Timed out", saved: false },
    { value: "reply", label: "Lost reply", phone: "Timed out", saved: true },
    { value: "reject", label: "Rejected", phone: "Sign in again", saved: false }
  ];
  let fault = $state("reply");
  const result = $derived(failures.find(f => f.value === fault)!);
</script>

<section data-send="timeout" aria-label="What happened to Mina’s message?">
  <Frame>
    {#snippet header()}
      <FailureInjection label="What went wrong?" options={failures} bind:value={fault}/>
    {/snippet}
    <div class="comparison" aria-live="polite">
      <div>
        <span>Mina’s phone</span>
        <div class="message outgoing">
          {draft.text}
          <small>{result.phone}</small>
        </div>
      </div>
      <div>
        <span>Saved on the server</span>
        {#if result.saved}
          <div class="message">{draft.text}</div>
        {:else}
          <div class="empty">No message</div>
        {/if}
      </div>
    </div>
  </Frame>
</section>

<style>
  .comparison { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; }
  .comparison span { display: block; color: var(--ink-2); font-size: var(--text-label); margin-bottom: 9px; }
  .comparison .outgoing { margin-left: 0; }
  small { display: block; color: var(--danger); margin-top: 4px; font-size: var(--text-caption); }
  .empty { padding-block: 9px; color: var(--muted); }
  @container (max-width: 370px) {
    [data-send="timeout"] :global([data-slot="segmented-control-item"]) { padding-inline: 4px; }
    .comparison { gap: 10px; }
    .comparison span { font-size: var(--text-caption); }
    .message { padding-inline: 10px; }
  }
  @container (max-width: 300px) {
    [data-send="timeout"] :global([data-slot="segmented-control-item"]) { font-size: var(--text-caption); padding-inline: 3px; }
  }
</style>
