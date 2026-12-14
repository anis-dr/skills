<script lang="ts">
  import type { Snippet } from "svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";
  import { Frame } from "../frame";
  import { D2Diagram, edgeId, type Diagram, type Values } from "../d2-diagram";

  let { diagram, details, route, values, label = "Request path", interval = 1600, controls, active = $bindable() }: {
    diagram: Diagram; details: Record<string, string>; route: readonly string[]; values?: Values;
    label?: string; interval?: number; controls?: Snippet; active?: string;
  } = $props();

  let playing = $state(false);
  let step = $state(0);
  const selected = $derived(active ?? route[0]);
  const last = $derived(route.length - 1);
  const hop = $derived(step > 0 && selected === route[step] ? edgeId(route[step - 1], selected) : undefined);
  const caption = $derived(hop && details[hop] ? hop : selected);
  const selectable = $derived(Object.fromEntries(Object.keys(details)
    .filter(key => !key.includes(" -> ")).map(id => [id, "Inspect " + id])));
  const path = $derived.by(() => {
    if (!route.length) throw Error(label + " needs a starting node");
    return route.flatMap((node, i) => {
      if (!details[node]) throw Error(label + ' needs a description for "' + node + '"');
      return i ? [edgeId(route[i - 1], node), node] : [node];
    });
  });

  // Reset the trace without remounting the controls or replacing the SVG.
  const routeKey = $derived(JSON.stringify(route));
  let previous: string | undefined;
  $effect.pre(() => {
    if (previous !== undefined && previous !== routeKey) inspect(route[0]);
    previous = routeKey;
  });

  function inspect(id: string) {
    playing = false;
    step = 0;
    active = id;
  }
  function advance() {
    step = step >= last ? 0 : step + 1;
    active = route[step];
    if (step === last) playing = false;
  }
  function toggle() {
    if (playing) { playing = false; return; }
    if (step === last) step = 0;
    playing = true;
    advance();
  }
  $effect(() => {
    if (!playing) return;
    const position = step;
    const timer = setTimeout(() => { if (position === step) advance(); }, interval);
    return () => clearTimeout(timer);
  });
</script>

<svelte:document onvisibilitychange={() => { if (document.hidden) playing = false; }}/>

<div data-slot="architecture-diagram">
  <Frame {label} inset={false}>
    {#snippet header()}
      <div class="top">
        {#if controls}{@render controls()}{:else}<strong>{label}</strong>{/if}
        {#if route.length > 1}
          <div class="actions">
            <Button size="sm" variant="outline" class="w-22" onclick={toggle}>
              {#if playing}<Pause/>Pause{:else if step === last}<RotateCcw/>Replay{:else}<Play/>Trace{/if}
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Next hop" onclick={() => { playing = false; advance(); }}><ArrowRight/></Button>
          </div>
        {/if}
      </div>
    {/snippet}
    <D2Diagram {diagram} {label} {values} {selectable} onselect={inspect}
      active={[selected]} highlight={hop ? [route[step - 1], hop] : path}/>
    {#snippet footer()}
      <div class="descriptions" aria-live="polite">
        {#each Object.entries(details) as [id, detail]}
          <div class:shown={caption === id}>{detail}</div>
        {/each}
      </div>
    {/snippet}
  </Frame>
</div>

<style>
  [data-slot="architecture-diagram"] { border-radius: var(--radius); }
  .top, .actions { display: flex; align-items: center; gap: 6px; }
  .top { flex-wrap: wrap; justify-content: space-between; font-size: var(--text-label); }
  .actions { margin-left: auto; }
  .descriptions { display: grid; color: var(--ink-2); }
  .descriptions div { grid-area: 1 / 1; visibility: hidden; }
  .descriptions .shown { visibility: visible; }
</style>
