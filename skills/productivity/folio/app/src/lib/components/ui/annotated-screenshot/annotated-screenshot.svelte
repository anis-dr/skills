<script lang="ts">
  import type { Snippet } from "svelte";
  import ZoomIn from "@lucide/svelte/icons/zoom-in";
  import ZoomOut from "@lucide/svelte/icons/zoom-out";
  import { Button } from "../button";

  type Point = { x: number; y: number; title: string; text: string };
  let { points, image, active = $bindable(0), zoom = 2.25, label = "Image details" }: {
    points: readonly Point[]; image: Snippet; active?: number; zoom?: number; label?: string;
  } = $props();

  let enlarged = $state(false);
  let height = $state(0);
  const focus = $derived(points[active]);
</script>

<div data-slot="annotated-screenshot" role="group" aria-label={label}>
  <div class="surface" bind:clientHeight={height}>
    <div class="image">{@render image()}</div>
    {#if enlarged && focus}
      <div class="lens" aria-hidden="true" style:--max-radius={height * .43 + "px"} style:--x={focus.x + "%"} style:--y={focus.y + "%"}>
        <div class="image" style:transform={"scale(" + zoom + ")"}>{@render image()}</div>
      </div>
    {/if}
    {#each points as point, index}
      <button class="pin" class:magnified={enlarged && active === index} type="button"
        style:left={point.x + "%"} style:top={point.y + "%"} aria-label={point.title}
        aria-pressed={active === index} onclick={() => {
          if (index === active) enlarged = !enlarged;
          active = index;
        }}>
        {index + 1}
      </button>
    {/each}
  </div>
  {#if focus}
    <div class="readout">
      <div class="notes">
        {#each points as point, index}
          <div class:visible={index === active}>
            <strong>{index + 1}. {point.title}</strong>{point.text}
          </div>
        {/each}
      </div>
      <div class="zoom">
        <Button variant="outline" size="icon" aria-label={enlarged ? "Close magnifier" : "Magnify detail"} aria-pressed={enlarged} onclick={() => enlarged = !enlarged}>
          {#if enlarged}<ZoomOut/>{:else}<ZoomIn/>{/if}
        </Button>
      </div>
    </div>
  {/if}
</div>

<style>
  [data-slot="annotated-screenshot"] {
    border: 1px solid var(--line); border-radius: var(--radius); background: var(--paper);
    overflow: hidden; container-type: inline-size;
  }
  .surface { position: relative; isolation: isolate; }
  .image { pointer-events: none; }
  .image > :global(img), .image > :global(svg) { display: block; width: 100%; height: auto; }
  .pin {
    width: 27px; height: 27px; padding: 0; border-radius: 50%; color: #21211f; background: white;
    display: grid; place-items: center; position: absolute; translate: -50% -50%; cursor: pointer;
    border: 2px solid white; box-shadow: 0 1px 2px #0004, 0 2px 8px #0003;
    font: 650 var(--text-label)/1 var(--sans);
  }
  .pin::after { content: ""; position: absolute; inset: -6px; }
  .pin[aria-pressed="true"] { color: white; background: #1b1b1a; box-shadow: 0 0 0 5px #0002; }
  .magnified { opacity: 0; }
  .magnified:focus-visible { opacity: 1; }
  .lens {
    --radius-lens: min(var(--max-radius), clamp(46px, 13cqw, 106px));
    --center-x: clamp(var(--radius-lens), var(--x), 100% - var(--radius-lens));
    --center-y: clamp(var(--radius-lens), var(--y), 100% - var(--radius-lens));
    position: absolute; inset: 0; pointer-events: none;
    clip-path: circle(var(--radius-lens) at var(--center-x) var(--center-y));
  }
  .lens .image { transform-origin: var(--x) var(--y); }
  .lens::after {
    content: ""; position: absolute; left: var(--center-x); top: var(--center-y); width: calc(2 * var(--radius-lens));
    aspect-ratio: 1; border-radius: 50%; border: 3px solid white; translate: -50% -50%; box-shadow: inset 0 0 4px #0003;
  }
  .readout { display: flex; align-items: start; justify-content: space-between; gap: 12px; padding: 14px var(--panel-inset); border-top: 1px solid var(--line); }
  .notes { display: grid; color: var(--muted); font: 400 var(--text-small)/1.5 var(--sans); }
  .notes div { grid-area: 1 / 1; visibility: hidden; }
  .notes .visible { visibility: visible; }
  strong { color: var(--ink); display: block; margin-bottom: 2px; }
  @media (prefers-reduced-motion: no-preference) {
    .pin { transition: background var(--dur-short), color var(--dur-short), scale var(--dur-short) var(--ease-out); }
    .pin:hover { scale: 1.1; }
  }
  @media (scripting: none), print {
    .notes { gap: 10px; }
    .notes div { grid-area: auto; visibility: visible; }
    .zoom { display: none; }
    .pin { pointer-events: none; }
  }
</style>
