<script lang="ts">
  import Bookmark from "@lucide/svelte/icons/bookmark";
  import Check from "@lucide/svelte/icons/check";
  import { Button } from "$ui/button";
  import { DevicePreview } from "$ui/device-preview";
  import StoryView from "./StoryView.svelte";
  let saved = $state(false);
</script>

<DevicePreview title="Island walks">
  {#snippet children(device)}
    <div class="guide" class:phone={device === "phone"}>
      <div class="art"><StoryView index={2}/></div>
      <div class="description">
        <strong>North Ridge</strong>
        <span>Ferry to Seal Cove</span>
        <div class="facts"><span>6.2 km</span><span>2 h 15 min</span></div>
        <Button variant={saved ? "outline" : "default"} aria-pressed={saved} onclick={() => saved = !saved}>
          {#if saved}<Check/>Saved{:else}<Bookmark/>Save walk{/if}
        </Button>
      </div>
    </div>
  {/snippet}
</DevicePreview>

<style>
  .guide { display: grid; grid-template-columns: minmax(0, 1fr) 39%; color: var(--ink); }
  .art { display: grid; }
  .art :global(svg) { height: 100%; object-fit: cover; }
  .description { display: flex; flex-direction: column; align-items: start; justify-content: center; padding: 22px; font-size: var(--text-small); color: var(--muted); }
  strong { color: var(--ink); font-size: var(--text-title); }
  .facts { display: flex; gap: 14px; margin: 12px 0 20px; font-variant-numeric: tabular-nums; font-size: var(--text-label); color: var(--ink-2); }
  .phone { display: block; }
  .phone .description { padding: 22px 18px 12px; }
  .phone :global(button) { width: 100%; }
  @container preview (max-width: 540px) {
    .guide:not(.phone) { grid-template-columns: 42% 1fr; }
    .guide:not(.phone) .description { padding: 14px; }
    .guide:not(.phone) .art { overflow: hidden; }
    .guide:not(.phone) .art :global(svg) { width: auto; max-width: none; height: 100%; justify-self: center; }
  }
  @media (scripting: none), print { .description :global(button) { display: none; } }
</style>
