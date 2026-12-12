<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Maximize from "@lucide/svelte/icons/maximize-2";
  import ZoomIn from "@lucide/svelte/icons/zoom-in";
  import ZoomOut from "@lucide/svelte/icons/zoom-out";
  import X from "@lucide/svelte/icons/x";
  import { Button } from "../button";

  let { items, media, active = $bindable(0), label }: {
    items: readonly string[];
    media: Snippet<[number]>;
    active?: number;
    label: string;
  } = $props();

  let dialog = $state<HTMLDialogElement>();
  let viewport = $state<HTMLDivElement>();
  let zoomed = $state(false);
  let start: { id: number; x: number; y: number; left: number; top: number } | undefined;
  function move(by: number) {
    if (!items.length) return;
    active = (active + items.length + by) % items.length;
    zoomed = false;
    viewport?.scrollTo(0, 0);
  }
  async function toggleZoom() {
    zoomed = !zoomed;
    await tick();
    if (!viewport) return;
    viewport.scrollTo(zoomed ? viewport.clientWidth / 2 : 0, zoomed ? viewport.clientHeight / 2 : 0);
  }
  function navigate(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }
  function track(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (!event.isPrimary || event.button !== 0 || (zoomed && event.pointerType !== "mouse")) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY,
      left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pan(event: PointerEvent) {
    if (!zoomed || !start || start.id !== event.pointerId) return;
    viewport?.scrollTo(start.left + start.x - event.clientX, start.top + start.y - event.clientY);
  }
  function release(event: PointerEvent) {
    if (event.pointerId !== start?.id) return;
    const delta = event.clientX - start.x;
    if (!zoomed && Math.abs(delta) > Math.max(30, Math.abs(event.clientY - start.y) * 1.5)) move(delta > 0 ? -1 : 1);
    start = undefined;
  }
</script>

{#snippet controls()}
  <div class="controls">
    <span class="caption">{items[active]}</span>
    {#if items.length > 1}
      <div class="nav">
        <Button size="icon" variant="ghost" aria-label="Previous image" onclick={() => move(-1)}><ChevronLeft/></Button>
        <span>{active + 1} / {items.length}</span>
        <Button size="icon" variant="ghost" aria-label="Next image" onclick={() => move(1)}><ChevronRight/></Button>
      </div>
    {/if}
  </div>
{/snippet}

{#if items.length}
  <div data-slot="media-gallery" role="group" aria-label={label} onkeydowncapture={navigate}>
    <div class="stage" role="group" aria-label={items[active]} onpointerdown={track} onpointerup={release} onpointercancel={() => start = undefined}>
      {#each items as caption, index}
        <div class="item" class:current={index === active}>
          {@render media(index)}
          <span>{caption}</span>
        </div>
      {/each}
    </div>
    <button class="expand" type="button" aria-label="Enlarge image" onclick={() => dialog?.showModal()}><Maximize size={16}/></button>
    {@render controls()}
    <dialog bind:this={dialog} aria-label={label} onclose={() => zoomed = false}>
      <div class="tools">
        <Button size="icon" variant="ghost" aria-label={zoomed ? "Zoom out" : "Zoom in"} onclick={toggleZoom}>
          {#if zoomed}<ZoomOut/>{:else}<ZoomIn/>{/if}
        </Button>
        <Button size="icon" variant="ghost" aria-label="Close gallery" onclick={() => dialog?.close()}><X/></Button>
      </div>
      <div class="viewport" role="group" aria-label={items[active]} class:zoomed bind:this={viewport} onpointerdown={track} onpointermove={pan} onpointerup={release} onpointercancel={() => start = undefined}>
        <div class="large">{@render media(active)}</div>
      </div>
      {@render controls()}
    </dialog>
  </div>
{/if}

<style>
  [data-slot="media-gallery"] { position: relative; overflow: hidden; background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); }
  .stage { display: grid; overflow: hidden; user-select: none; touch-action: pan-y; }
  .item { min-width: 0; grid-area: 1 / 1; opacity: 0; visibility: hidden; align-self: center; }
  .item span { display: none; }
  .current { opacity: 1; visibility: visible; }
  .item, .large { pointer-events: none; }
  :is(.item, .large) > :global(img), :is(.item, .large) > :global(svg) { display: block; width: 100%; height: auto; }
  .expand {
    position: absolute; right: 12px; top: 12px; width: 34px; height: 34px; cursor: pointer; border-radius: 9px;
    background: #111a; color: white; backdrop-filter: blur(10px); display: grid; place-items: center;
  }
  .expand:hover { background: #111c; }
  .controls, .nav, .tools { display: flex; align-items: center; }
  .controls { padding: 10px 12px 10px var(--panel-inset); gap: 10px; font-size: var(--text-small); line-height: 1.45; justify-content: space-between; }
  .nav { font-size: var(--text-label); color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
  dialog { margin: auto; max-height: 95dvh; width: min(96vw, 1280px); max-width: none; background: var(--paper); color: var(--ink); border-radius: var(--radius); }
  dialog::backdrop { background: #080809a8; backdrop-filter: blur(12px); }
  .tools { justify-content: end; padding: 6px 8px; gap: 4px; }
  .viewport { overflow: auto; max-height: calc(95dvh - 126px); touch-action: pan-y; overscroll-behavior: contain; }
  .large { width: 100%; }
  .zoomed { touch-action: auto; cursor: grab; user-select: none; }
  .zoomed:active { cursor: grabbing; }
  .zoomed .large { width: 200%; }
  @media (prefers-reduced-motion: no-preference) {
    .item { transition: opacity var(--dur-medium) var(--ease-out), visibility var(--dur-medium); }
  }
  @media (scripting: none), print {
    .stage { display: block; }
    .item { opacity: 1; visibility: visible; }
    .item span { display: block; padding: 12px var(--panel-inset); font-size: var(--text-small); }
    .controls, .expand { display: none; }
  }
</style>
