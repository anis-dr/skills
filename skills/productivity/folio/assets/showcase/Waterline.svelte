<script lang="ts">
  import { onDestroy } from "svelte";
  import Play from "@lucide/svelte/icons/play";
  import Pause from "@lucide/svelte/icons/pause";
  import { Button } from "$ui/button";
  import { Slider } from "$ui/slider";
  import waterline from "./waterline.webp?inline";
  import { createScore } from "./night-score";

  let depth = $state(30);
  let playing = $state(false);
  let failed = $state(false);
  let score: ReturnType<typeof createScore> | undefined;
  let track = $state<HTMLElement | null>(null);

  // The shared slider puts focus on its thumb, inside the track wrapper.
  $effect(() => {
    const thumb = track?.querySelector('[role="slider"]');
    thumb?.setAttribute("aria-label", "Underwater mix");
    thumb?.setAttribute("aria-valuetext", depth + "% underwater, " + (100 - depth) + "% poolside");
  });

  async function toggle() {
    try {
      failed = false;
      if (!score) {
        score = createScore(depth);
        const { context } = score;
        context.onstatechange = () => { playing = context.state === "running"; };
      }
      const { context } = score;
      if (playing) await context.suspend();
      else await context.resume();
      playing = context.state === "running";
    } catch {
      failed = true;
    }
  }

  function changeDepth(value: number) {
    depth = value;
    score?.mix(depth);
  }

  onDestroy(() => { void score?.context.close(); });
</script>

<svelte:document onvisibilitychange={() => {
  if (document.hidden && score) void score.context.suspend();
}} />

<header class="poster">
  <img src={waterline} width="1536" height="1024" alt="" style:top={-depth * .063 + "%"} />
  <h1><span>Night</span> <em>Swim</em></h1>
  <div class="festival">
    <svg aria-hidden="true" viewBox="0 0 60 32" fill="none" stroke="currentColor" stroke-width="4">
      {#each [5, 16, 27] as y}
        <path d={'M0 ' + y + 'q7.5 -6 15 0t15 0t15 0t15 0'} />
      {/each}
    </svg>
    <span>Underwater <br/>music festival</span>
  </div>
  <div class="venue">
    Orchard Baths<br/>
    <time datetime="2026-12-18">18 Dec 2026</time>
  </div>
</header>

<div class="player">
  <Button size="lg" class="listen" onclick={toggle} aria-label={playing ? "Pause Glass Hours" : "Play Glass Hours"}>
    {#if playing}<Pause fill="currentColor" />Pause{:else}<Play fill="currentColor" />Listen{/if}
  </Button>
  <span class="credit">Glass Hours <span>by Mira Vale</span></span>
  <div class="mix">
    <span>Poolside</span>
    <Slider bind:ref={track} type="single" min={0} max={100} value={depth} onValueChange={changeDepth} />
    <span>Underwater</span>
  </div>
</div>
{#if failed}<p role="alert">Audio couldn’t start. Open this file in a browser to listen.</p>{/if}

<style>
  .poster {
    position: relative;
    height: 62cqi;
    overflow: hidden;
    background: #061439;
    color: #071431;
  }
  img { position: absolute; left: 0; width: 100%; height: 110%; object-fit: cover; }
  h1 { margin: 0; font-size: 22.5cqi; line-height: .9; }
  h1 span, h1 em { position: absolute; }
  h1 span { left: 3.8%; top: 1.9%; font-weight: 710; letter-spacing: -.055em; }
  h1 em {
    right: 6%;
    bottom: 3.5%;
    color: #fff6df;
    font: italic 400 25.5cqi/.94 "Times New Roman", Times, serif;
    letter-spacing: -.06em;
  }
  .festival, .venue {
    position: absolute;
    font: 575 clamp(1rem, 2.25cqi, 1.72rem)/1.04 var(--sans);
    letter-spacing: -.04em;
  }
  .festival { top: 10.5%; right: 5.2%; }
  .festival svg { width: 2em; margin-bottom: .45em; }
  .venue { left: 5.2%; bottom: 9%; color: #fff6df; }
  .player, .mix { display: flex; align-items: center; }
  .player {
    margin: clamp(18px, 3.3cqi, 36px) clamp(20px, 5.2cqi, 56px) clamp(32px, 5.6cqi, 62px);
    gap: 14px;
  }
  .player :global(.listen) { width: 6.2rem; border-radius: 50px; height: 2.6rem; }
  .credit { font-weight: 580; letter-spacing: -.025em; }
  .credit span { font-weight: 400; color: var(--ink-2); }
  .mix { gap: clamp(12px, 1.8cqi, 20px); margin-left: auto; width: 44%; font-size: .9rem; letter-spacing: -.015em; }
  .mix > span { font-weight: 490; }
  @media (max-width: 820px) {
    .credit span { display: block; font-size: .87rem; }
    .credit { line-height: 1.3; }
  }
  @media (max-width: 660px) {
    .poster { height: 110cqi; }
    img { object-position: 12% center; }
    h1 span { top: 11.4%; left: 3.3%; font-size: 31.5cqi; }
    h1 em { bottom: 11.3%; right: 7%; font-size: 36cqi; }
    .festival, .venue { font-size: clamp(.84rem, 3.8cqi, 1.3rem); letter-spacing: -.022em; }
    .festival { display: flex; align-items: center; gap: .65em; top: 5%; left: 5.2%; }
    .festival svg { margin: 0; }
    .festival br, .venue br { display: none; }
    .venue { left: 5.2%; right: 5.2%; bottom: 5%; display: flex; justify-content: space-between; }
    .player { flex-wrap: wrap; gap: 18px 12px; }
    .mix { width: 100%; font-size: .86rem; }
    .credit span { display: inline; font-size: inherit; }
  }
  @media (max-width: 410px) {
    .credit span { display: block; font-size: .87rem; }
  }
</style>
