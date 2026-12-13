<script module lang="ts">
  export const trails = [
    { value: "ridge", label: "Ridge", name: "North Ridge", distance: "6.2 km", climb: "280 m", time: "2 h 15 min", size: 16 },
    { value: "cove", label: "Cove", name: "Cove Path", distance: "4.1 km", climb: "95 m", time: "1 h 20 min", size: 12 },
  ] as const;
  type Settings = { route: "ridge" | "cove"; photos: boolean };
  export const initial: Settings = { route: "ridge", photos: true };
  export function guide(settings: Settings) {
    const trail = trails.find(t => t.value === settings.route)!;
    return { ...trail, size: trail.size + (settings.photos ? 28 : 0) };
  }
</script>

<script lang="ts">
  import { FeaturePlayground } from "$ui/feature-playground";
  import { Segmented } from "$ui/segmented";
  import { Switch } from "$ui/switch";
  import StoryMap from "./StoryMap.svelte";

  let { settings = $bindable() }: { settings: Settings } = $props();
</script>

<FeaturePlayground {initial} bind:value={settings} label="Trail guide">
  {#snippet preview(settings)}
    <StoryMap route={settings.route} view="0 20 800 420"/>
  {/snippet}
  {#snippet controls(settings, change)}
    <Segmented options={trails} value={settings.route} label="Route" onchange={route => change({ ...settings, route })}/>
    <label><Switch checked={settings.photos} onCheckedChange={photos => change({ ...settings, photos })}/>Pictures</label>
  {/snippet}
  {#snippet result(settings)}
    {@const trail = guide(settings)}
    <div class="estimates">
      <span><strong>{trail.distance}</strong> on foot</span>
      <span><strong>{trail.climb}</strong> ascent</span>
      <span><strong>{trail.time}</strong> on trail</span>
      <span><strong>{trail.size} MB</strong> offline</span>
    </div>
  {/snippet}
</FeaturePlayground>

<style>
  label { display: inline-flex; align-items: center; gap: 6px; font-size: var(--text-label); }
  .estimates { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px 6px; font-size: var(--text-label); }
  strong { display: block; color: var(--ink); font-size: var(--text-body); font-weight: 580; }
  @container (max-width: 420px) {
    .estimates { grid-template-columns: repeat(2, 1fr); }
    strong { display: block; font-size: var(--text-small); }
  }
</style>
