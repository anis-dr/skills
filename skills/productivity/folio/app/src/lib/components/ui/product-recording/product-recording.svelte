<script lang="ts">
  import { onMount } from "svelte";
  import Play from "@lucide/svelte/icons/play";
  import Pause from "@lucide/svelte/icons/pause";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";

  let { src, poster, description, width, height }: {
    src: string; poster: string; description: string; width: number; height: number;
  } = $props();

  let video = $state<HTMLVideoElement>();
  let mounted = $state(false);
  let failed = $state(false);
  let paused = $state(true);
  let duration = $state(0);
  let position = $state(0);
  const ended = $derived(duration > 0 && position >= duration);
  const descriptionId = $props.id();
  function clock(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  }
  async function toggle() {
    if (!video) return;
    if (!video.paused) return video.pause();
    if (ended) video.currentTime = 0;
    try {
      await video.play();
    } catch (error) {
      // A fast pause or a tab change can interrupt a valid play request.
      if (!(error instanceof DOMException && error.name === "AbortError")) failed = true;
    }
  }

  onMount(() => {
    mounted = true;
    if (!video || video.error) { failed = true; return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video?.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  });
</script>

<svelte:document onvisibilitychange={() => { if (document.hidden) video?.pause(); }} />

<div data-slot="product-recording">
  <div class="player">
    {#if failed}
      <img src={poster} {width} {height} alt={description}/>
    {:else}
      <video {src} {poster} {width} {height} muted playsinline preload="metadata" controls={!mounted}
        aria-describedby={descriptionId} bind:this={video}
        bind:paused bind:duration bind:currentTime={position} onerror={() => failed = true}>
        {description}
      </video>
      {#if mounted}
        <div class="transport">
          <Button size="sm" class="w-22" onclick={toggle}>
            {#if !paused}<Pause/>Pause{:else if ended}<RotateCcw/>Replay{:else}<Play/>Play{/if}
          </Button>
          <input type="range" aria-label="Recording position" min="0" max={duration || 0} step="any"
            value={position} disabled={!duration} aria-valuetext={clock(position)}
            onpointerdown={() => video?.pause()}
            oninput={e => { video?.pause(); position = e.currentTarget.valueAsNumber; }}/>
          <span>{clock(position)} / {clock(duration)}</span>
        </div>
      {/if}
    {/if}
  </div>
  <div class="description" id={descriptionId}>{description}</div>
</div>

<style>
  [data-slot="product-recording"] { color: var(--ink); font: 400 var(--text-small)/1.5 var(--sans); }
  .player { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); overflow: clip; }
  video, img { display: block; width: 100%; height: auto; }
  .transport {
    display: flex; gap: 12px; align-items: center; padding: 10px var(--panel-inset);
    font-size: var(--text-caption); font-variant-numeric: tabular-nums; white-space: nowrap;
    border-top: 1px solid var(--line); background: var(--code-bg);
  }
  input { flex: 1; min-width: 0; height: 30px; accent-color: var(--ink); cursor: pointer; touch-action: pan-y; }
  .description { margin-top: 10px; color: var(--ink-2); }
  @media (scripting: none), print { .transport { display: none; } }
</style>
