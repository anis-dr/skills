<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Segmented } from "$ui/segmented";
  import { append, committed, draft } from "./SendModel";

  const options = [
    { value: "new", label: "New message" },
    { value: "same", label: "Same message" }
  ];
  let mode = $state("new");
  const retry = $derived(mode === "same" ? draft : { ...draft, id: "second-send" });
  const log = $derived(append(committed, retry));
</script>

<section data-send="retry" aria-label="What Theo receives after a retry">
  <Frame>
    {#snippet header()}
      <div class="choice">
        <span>How the app handles retries</span>
        <Segmented label="Treat the retry as" {options} bind:value={mode}/>
      </div>
      <span class="static">The app treats the retry as a new message.</span>
    {/snippet}
    <div class="thread" aria-live="polite">
      <div class="who">Theo’s phone</div>
      {#each log as message (message.id)}
        <div class="message">{message.text}</div>
      {/each}
    </div>
  </Frame>
</section>

<style>
  .choice { display: flex; gap: 8px 16px; align-items: center; flex-wrap: wrap; justify-content: space-between; }
  .choice span, .who { color: var(--ink-2); font-size: var(--text-label); font-weight: 500; }
  .thread { display: grid; grid-template-rows: auto repeat(2, 1fr); gap: 6px; }
  .static { display: none; }
  @media (scripting: none), print {
    .choice { display: none; }
    .static { display: block; }
  }
</style>
