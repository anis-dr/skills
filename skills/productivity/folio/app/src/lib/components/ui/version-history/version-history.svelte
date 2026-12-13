<script lang="ts">
  import type { Snippet } from "svelte";

  let { versions, step = $bindable(0), label = "Version history", snapshot }: {
    versions: readonly { label: string; detail?: string }[];
    step?: number;
    label?: string;
    snapshot?: Snippet<[index: number]>;
  } = $props();

  let rail: HTMLDivElement;
  const index = $derived(Math.max(0, Math.min(step, versions.length - 1)));

  // Moving the cursor from another view should never scroll the article.
  $effect(() => {
    const item = rail.children[index] as HTMLElement | undefined;
    if (!item) return;
    const right = item.offsetLeft + item.offsetWidth;
    if (item.offsetLeft < rail.scrollLeft) rail.scrollLeft = item.offsetLeft;
    else if (right > rail.scrollLeft + rail.clientWidth) rail.scrollLeft = right - rail.clientWidth;
  });
</script>

<div data-slot="version-history" role="group" aria-label={label}>
  <div class="rail" bind:this={rail}>
    {#each versions as version, i}
      <button type="button" aria-current={index === i ? "step" : undefined} class:future={index < i}
        onclick={() => step = i}>{version.label}</button>
    {/each}
  </div>
  {#if versions.some(v => v.detail)}
    <div class="detail">
      {#each versions as version, i}
        <div class:visible={index === i}>{version.detail ?? ""}</div>
      {/each}
    </div>
  {/if}
  {#if versions.length}{@render snapshot?.(index)}{/if}
</div>

<style>
  [data-slot="version-history"] {
    display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px;
    color: var(--ink-2); font: 400 var(--text-small)/1.5 var(--sans);
  }
  .rail {
    display: flex; gap: 3px; position: relative; overflow-x: auto;
    scrollbar-width: thin; overscroll-behavior-inline: contain;
  }
  .rail button {
    flex: 1 0 3rem; font: 500 var(--text-label)/1.3 var(--sans);
    font-variant-numeric: tabular-nums; padding: 8px 4px; min-height: 2.25rem;
    border-top: 2px solid var(--muted); color: var(--ink-2); cursor: pointer;
    border-radius: 0 0 5px 5px;
  }
  .rail button.future { border-color: var(--line); color: var(--muted); }
  @media (hover: hover) { .rail button:hover { background: var(--tint); color: var(--ink); } }
  .rail button[aria-current] { color: var(--blue); background: var(--blue-bg); border-color: var(--blue); }
  .rail button:focus-visible { outline: 2px solid var(--blue); outline-offset: -2px; }
  .detail { display: grid; overflow-wrap: anywhere; }
  .detail > div { grid-area: 1/1; visibility: hidden; }
  .detail > .visible { visibility: visible; }
  @media (scripting: none), print { .rail { display: none; } }
</style>
