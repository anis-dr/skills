<script lang="ts">
  import { onMount } from "svelte";
  import Download from "@lucide/svelte/icons/download";
  import { Button } from "$ui/button";
  import { Segmented } from "$ui/segmented";
  import alpine from "./alpine.webp?inline";

  const sizes = [
    { value: "1000", label: "1,000 px" },
    { value: "1001", label: "1,001 px" }
  ];
  const height = 625;
  let size = $state("1000");
  let width = $derived(Number(size));
  let cuts = $derived([0, Math.round(width / 3), Math.round(2 * width / 3), width]);
  let position = $state(65);
  let photo = $state.raw<HTMLImageElement>();
  let drag: { id: number; x: number; start: number } | undefined;
  const slides: HTMLCanvasElement[] = [];
  let frame: HTMLCanvasElement;

  onMount(() => {
    frame = document.createElement("canvas");
    frame.height = height;
    const image = new Image();
    image.onload = () => { photo = image; };
    image.src = alpine;
    return () => { image.onload = null; };
  });

  // Resample only once. The preview canvases are the exact downloads the reader saves.
  $effect(() => {
    if (!photo) return;
    if (frame.width !== width) frame.width = width;
    const full = height * photo.naturalWidth / photo.naturalHeight;
    const offset = (full - width) * position / 100;
    frame.getContext("2d")!.drawImage(photo, -offset, 0, full, height);
    slides.forEach((slide, i) => {
      slide.getContext("2d")!.drawImage(frame, -cuts[i], 0);
    });
  });

  function start(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, start: position };
  }

  function move(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (!photo || !drag || drag.id !== event.pointerId) return;
    const travel = height * photo.naturalWidth / photo.naturalHeight - width;
    const dx = (event.clientX - drag.x) * width / event.currentTarget.clientWidth;
    position = Math.round(clamp(drag.start - 100 * dx / travel));
  }

  const clamp = (value: number) => Math.max(0, Math.min(100, value));
  function nudge(event: KeyboardEvent) {
    const next = { ArrowLeft: position - 5, ArrowRight: position + 5, Home: 0, End: 100 };
    if (!(event.key in next)) return;
    event.preventDefault();
    position = clamp(next[event.key as keyof typeof next]);
  }

  function save(index: number) {
    const link = document.createElement("a");
    link.download = "alpine-" + width + "-" + (index + 1) + ".png";
    link.href = slides[index].toDataURL("image/png");
    link.click();
  }
</script>

<div class="export">
  <div class="tools">
    <span>Drag to reframe</span>
    <Segmented label="Total export width" options={sizes} bind:value={size} />
  </div>
  <div class="crop" style:grid-template-columns={cuts.slice(1).map((end, i) => (end - cuts[i]) + "fr").join(" ")}
    role="slider" tabindex="0" aria-label="Horizontal crop of a red cable car crossing the Alps"
    aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(position)}
    onkeydown={nudge} onpointerdown={start} onpointermove={move} onlostpointercapture={() => drag = undefined}>
    {#each cuts.slice(1) as end, i}
      <canvas bind:this={slides[i]} width={end - cuts[i]} {height}></canvas>
    {/each}
  </div>
  <div class="downloads">
    {#each cuts.slice(1) as end, i}
      {@const pixels = end - cuts[i]}
      <Button variant="ghost" size="lg" disabled={!photo} onclick={() => save(i)}
        aria-label={"Download slide " + (i + 1) + ", " + pixels + " pixels wide"} title={"Save slide " + (i + 1) + " as PNG"}>
        <Download />{pixels} px
      </Button>
    {/each}
  </div>
  <p aria-live="polite">
    {#if width === 1000}
      Three 333 px slides would lose a pixel. The middle slide gets it.
      <strong>What if you add one pixel to the panorama?</strong>
    {:else}
      Three 334 px slides would be one pixel too wide.
      <strong>Now the middle slide is the narrow one.</strong>
    {/if}
  </p>
</div>

<style>
  .export { font: 450 var(--text-small)/1.4 var(--sans); color: var(--ink-2); }
  .tools { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
  .tools span { text-wrap: balance; }
  .tools :global([role="radiogroup"]) { flex-shrink: 0; white-space: nowrap; }
  .crop, .downloads { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(3px, .55cqi, 6px); }
  .crop {
    aspect-ratio: 1000 / 625;
    grid-template-rows: minmax(0, 1fr);
    touch-action: pan-y pinch-zoom;
    user-select: none;
    cursor: grab;
  }
  .crop:active { cursor: grabbing; }
  .crop:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }
  canvas { width: 100%; height: 100%; min-width: 0; display: block; border-radius: clamp(4px, .8cqi, 9px); pointer-events: none; }
  .downloads { justify-items: center; margin-top: 6px; }
  p { font-size: clamp(1rem, 1.9cqi, 1.16rem); line-height: 1.52; letter-spacing: -.015em; margin: 1.3em 0 0; }
  strong { display: block; color: var(--ink); font-weight: 540; }
  @media (max-width: 430px) {
    .downloads :global(button) { padding-inline: 6px; }
    .tools span { font-size: .8125rem; }
    .tools { gap: 8px; }
  }
</style>
