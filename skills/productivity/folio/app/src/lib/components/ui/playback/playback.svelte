<script lang="ts">
  import Play from "@lucide/svelte/icons/play";
  import Pause from "@lucide/svelte/icons/pause";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";

  let { duration, value = $bindable(0), playing = $bindable(false), speed = 1, step = .01,
    label = "Playback position", format = (time: number) => time.toFixed(1) + "s" }: {
    duration: number;
    value?: number;
    playing?: boolean;
    speed?: number;
    step?: number;
    label?: string;
    format?: (time: number) => string;
  } = $props();

  const end = $derived(value >= duration);
  const fraction = $derived(duration > 0 ? Math.min(1, Math.max(0, value / duration)) : 0);
  const action = $derived(playing ? "Pause" : end ? "Replay" : "Play");

  function toggle() {
    if (end) value = 0;
    playing = !playing;
  }

  $effect(() => {
    if (!playing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame: number;
    let last = performance.now();
    function tick(now: number) {
      const delta = now - last;
      if (delta > 0 && (!reduced || delta >= 200)) {
        value = Math.min(duration, value + delta * speed / 1000);
        last = now;
      }
      if (value >= duration) playing = false;
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

<svelte:document onvisibilitychange={() => { if (document.hidden) playing = false; }}/>
<div data-slot="playback">
  <Button size="sm" class="w-22" onclick={toggle} disabled={duration <= 0}>
    {#if playing}<Pause/>{:else if end}<RotateCcw/>{:else}<Play/>{/if}
    {action}
  </Button>
  <input type="range" min="0" max={duration} {step} {value} style:--fill={100 * fraction + "%"}
    aria-label={label} aria-valuetext={format(value)}
    onpointerdown={() => playing = false}
    oninput={e => { playing = false; value = e.currentTarget.valueAsNumber; }}/>
  <span class="clock"><span aria-hidden="true">{format(duration)}</span><span>{format(value)}</span></span>
</div>

<style>
  [data-slot="playback"] { display: flex; gap: 16px; align-items: center; }
  .clock { display: grid; font-size: var(--text-label); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: end; }
  .clock span { grid-area: 1 / 1; }
  .clock span:first-child { visibility: hidden; }
  input {
    --rail: linear-gradient(to right, var(--ink) var(--fill), var(--segment-track) var(--fill));
    --knob: light-dark(white, #f4f4f2);
    cursor: pointer; min-width: 0; flex: 1; appearance: none; height: 32px; background: transparent; touch-action: pan-y;
  }
  input::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: var(--rail); }
  input::-moz-range-track { height: 4px; border-radius: 4px; background: var(--rail); }
  input::-webkit-slider-thumb {
    appearance: none; width: 15px; height: 15px; margin-top: -5.5px;
    border-radius: 50%; background: var(--knob); box-shadow: var(--segment-shadow), 0 0 0 1px rgb(0 0 0 / .1);
  }
  input::-moz-range-thumb {
    width: 15px; height: 15px; border: 0; border-radius: 50%;
    background: var(--knob); box-shadow: var(--segment-shadow), 0 0 0 1px rgb(0 0 0 / .1);
  }
  @media (scripting: none), print { [data-slot="playback"] { display: none; } }
</style>
