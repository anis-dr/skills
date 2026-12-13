<script module lang="ts">
  export type Revision = {
    title: string;
    code: string;
    lines?: readonly number[];
    text: string;
  };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { Frame } from "../frame";
  import { Stepper } from "../stepper";

  let { revisions, filename, step = $bindable(0), result }: {
    revisions: readonly Revision[]; filename?: string; step?: number;
    result?: Snippet<[number]>;
  } = $props();
</script>

<div data-slot="implementation-walkthrough">
  <Frame inset={false} label={filename ?? "Implementation"}>
    {#snippet header()}
      <div class="head">
        {#if filename}<span>{filename}</span>{/if}
        <Stepper steps={revisions.map(r => r.title)} bind:value={step} label="Revision" />
      </div>
    {/snippet}
    <div class="revisions">
      {#each revisions as revision, i}
        <div class="revision" class:shown={step === i}>
          <div class="title">{i + 1}. {revision.title}</div>
          <div class="source">
            {#each revision.code.trimEnd().split(/\r?\n/) as line, n}
              <div class:changed={revision.lines?.includes(n + 1)}>{line || " "}</div>
            {/each}
          </div>
          <div class="result">
            {#if result}{@render result(i)}{/if}
            <div class="note">{revision.text}</div>
          </div>
        </div>
      {/each}
    </div>
  </Frame>
</div>

<style>
  [data-slot="implementation-walkthrough"] { border-radius: var(--radius); }
  .head { display: flex; gap: 8px 16px; justify-content: space-between; align-items: center; flex-wrap: wrap; }
  .head span { font: var(--text-label)/1.5 var(--mono); color: var(--muted); overflow-wrap: anywhere; }
  /* All drafts share the code and result rows so the tallest example reserves their space. */
  .revisions { display: grid; grid-template-rows: auto auto; }
  .revision {
    grid-area: 1 / 1 / 3 / 2; display: grid; grid-template-rows: subgrid; min-width: 0; visibility: hidden;
  }
  .shown { visibility: visible; }
  .title { display: none; }
  .source { font: var(--text-code)/1.75 var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; padding-block: 14px; }
  .source > div { padding-inline: var(--panel-inset); }
  .changed { background: var(--blue-bg); box-shadow: inset 3px 0 var(--blue); }
  .result {
    display: grid; align-content: start; gap: 12px; border-top: 1px solid var(--line);
    padding: 14px var(--panel-inset);
  }
  .note { color: var(--ink-2); }
  @media (scripting: none), print {
    .head :global([data-slot="stepper"]) { display: none; }
    .revisions, .revision, .title { display: block; visibility: visible; }
    .revision { break-inside: avoid; }
    .title { font-weight: 550; padding: 14px var(--panel-inset) 0; }
    .revision + .revision { border-top: 1px solid var(--line); }
  }
</style>
