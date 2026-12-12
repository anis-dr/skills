<script lang="ts">
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Frame } from "../frame";
  import { Button } from "../button";

  type Step = { lines: number[]; text: string; values?: Record<string, string | number | boolean | null> };
  let { code, steps, filename, step = $bindable(0) }: {
    code: string; steps: readonly Step[]; filename?: string; step?: number;
  } = $props();

  const lines = $derived(code.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n"));
  const keys = $derived([...new Set(steps.flatMap(s => Object.keys(s.values ?? {})))]);
  const current = $derived(steps[step]);
  const last = $derived(step === steps.length - 1);
  function display(s: Step, key: string) {
    const value = s.values?.[key];
    return value === undefined ? "·" : String(value);
  }
</script>

<div data-slot="code-walkthrough">
  <Frame inset={false} label={filename ?? "Code walkthrough"}>
    {#snippet header()}
      <div class="head">
        <span>{filename ?? "Code"}</span>
        {#if current && steps.length > 1}
          <div class="controls">
            <Button size="icon-sm" variant="outline" aria-label="Previous step" disabled={step === 0} onclick={() => step--}><ChevronLeft/></Button>
            <span>{step + 1} / {steps.length}</span>
            <Button size="icon-sm" variant="outline" aria-label={last ? "Restart walkthrough" : "Next step"} onclick={() => step = last ? 0 : step + 1}>
              {#if last}<RotateCcw/>{:else}<ChevronRight/>{/if}
            </Button>
          </div>
        {/if}
      </div>
    {/snippet}
    <div class="listing">
      {#each lines as line, i}
        <div class="line" class:lit={current?.lines.includes(i + 1)}>
          <span aria-hidden="true">{i + 1}</span><span>{line}</span>
        </div>
      {/each}
    </div>
    {#if keys.length}
      <div class="variables">
        {#each keys as key}
          <span class="binding">{key}
            <b class:changed={step > 0 && current?.values?.[key] !== undefined && current.values[key] !== steps[step - 1]?.values?.[key]}>
              {#each steps as s, index}
                <span aria-hidden={index !== step} class:shown={index === step}>{display(s, key)}</span>
              {/each}
            </b>
          </span>
        {/each}
      </div>
    {/if}
    {#snippet footer()}
      <div class="notes">
        {#each steps as s, index}
          <div class:shown={index === step}>
            <span class="line-ref">{s.lines.join(", ")} · </span>{s.text}
          </div>
        {/each}
      </div>
    {/snippet}
  </Frame>
</div>

<style>
  [data-slot="code-walkthrough"] { border-radius: var(--radius); }
  .head, .controls, .variables, .binding { display: flex; align-items: center; gap: 8px; }
  .head { justify-content: space-between; font-size: var(--text-label); font-weight: 550; overflow-wrap: anywhere; }
  .controls { white-space: nowrap; font-variant-numeric: tabular-nums; font-weight: 450; color: var(--muted); }
  .listing { font: 400 var(--text-code)/1.7 var(--mono); padding-block: 12px; tab-size: 2; }
  .line { display: grid; grid-template-columns: 3ch minmax(0, 1fr); gap: 12px; padding: 3px var(--panel-inset) 3px 5px; }
  .line span:first-child { text-align: right; color: var(--muted); user-select: none; font-size: var(--text-caption); line-height: 1.9; }
  .line span:last-child { white-space: pre-wrap; overflow-wrap: anywhere; }
  .lit { background: var(--blue-bg); box-shadow: inset 3px 0 var(--blue); }
  .lit span:first-child { color: var(--blue); }
  .variables { border-top: 1px solid var(--line); padding: 12px var(--panel-inset); flex-wrap: wrap; gap: 8px 20px; }
  .binding { font: 400 var(--text-label)/1.5 var(--mono); color: var(--muted); min-width: 0; overflow-wrap: anywhere; }
  b { color: var(--ink); font-weight: 600; }
  .changed { color: var(--blue); }
  .notes { font-size: var(--text-small); color: var(--ink-2); }
  b, .notes { display: grid; }
  b span, .notes div { grid-area: 1 / 1; visibility: hidden; }
  .notes div.shown, b span.shown { visibility: visible; }
  .line-ref { display: none; }
  @container (max-width: 480px) { .listing { font-size: var(--text-caption); } }
  @media (prefers-reduced-motion: no-preference) { .line { transition: background-color var(--dur-short); } }
  @media (scripting: none), print {
    .controls, .variables { display: none; }
    .lit { background: none; box-shadow: none; }
    .line-ref { display: inline; color: var(--blue); margin-right: 5px; font-variant-numeric: tabular-nums; }
    .notes { gap: 8px; }
    .notes div { grid-area: auto; visibility: visible; }
  }
</style>
