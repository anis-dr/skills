<script lang="ts">
  import Bookmark from "@lucide/svelte/icons/bookmark";
  import Check from "@lucide/svelte/icons/check";
  import { Button } from "$ui/button";
  import { DevicePreview } from "$ui/device-preview";
  import StoryView from "./StoryView.svelte";
  import type { guide } from "./StoryRoute.svelte";
  let { trail }: { trail: ReturnType<typeof guide> } = $props();
  let savedSizes = $state<Partial<Record<"ridge" | "cove", number>>>({});
  const saved = $derived(savedSizes[trail.value] === trail.size);
</script>

<div class="stage">
  <DevicePreview title="Island walks">
    {#snippet children(device)}
      <div class="guide" class:phone={device === "phone"}>
        <div class="art"><StoryView index={2}/></div>
        <div class="description">
          <strong>{trail.name}</strong>
          <span>{trail.size} MB offline</span>
          <div class="facts"><span>{trail.distance}</span><span>{trail.time}</span></div>
          <Button variant={saved ? "outline" : "default"} aria-pressed={saved}
            onclick={() => savedSizes[trail.value] = saved ? undefined : trail.size}>
            {#if saved}<Check/>Saved{:else}<Bookmark/>Save walk{/if}
          </Button>
        </div>
      </div>
    {/snippet}
  </DevicePreview>
</div>

<style>
  /* Keep both layouts in view when switching at the bottom of the page. */
  @media screen and (scripting: enabled) {
    .stage :global([data-slot="device-preview"]) { min-height: 29rem; display: grid; grid-template-rows: auto 1fr; align-items: center; }
  }
  .guide { display: grid; grid-template-columns: minmax(0, 1fr) 39%; color: var(--ink); }
  .guide:not(.phone) { min-height: 315px; }
  .art { display: grid; place-content: center; overflow: hidden; }
  .guide:not(.phone) .art :global(svg) { width: auto; max-width: none; height: 315px; }
  .description { display: flex; flex-direction: column; align-items: start; justify-content: center; padding: 22px; font-size: var(--text-small); color: var(--muted); }
  strong { color: var(--ink); font-size: var(--text-title); }
  .facts { display: flex; gap: 14px; margin: 12px 0 20px; font-variant-numeric: tabular-nums; font-size: var(--text-label); color: var(--ink-2); }
  .description :global(button) { min-width: 8em; }
  .phone { display: block; }
  .phone .art { max-height: 160px; }
  .phone .description { padding: 22px 18px 12px; }
  .phone :global(button) { width: 100%; }
  @container preview (max-width: 540px) {
    .guide:not(.phone) { grid-template-columns: minmax(0, 1fr); grid-template-rows: 184px auto; }
    .guide:not(.phone) .description { padding: 16px; }
    .guide:not(.phone) .art :global(svg) { width: 100%; min-width: 356px; height: auto; }
  }
  @media (scripting: none), print { .description :global(button) { display: none; } }
</style>
