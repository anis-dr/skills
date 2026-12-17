<script lang="ts">
  import { onMount } from "svelte";
  import Play from "@lucide/svelte/icons/play";
  import Pause from "@lucide/svelte/icons/pause";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";

  let { duration, value = $bindable(0), playing = $bindable(false), speed = 1, step = .01, autoplay = false, loop = false,
    startLabel = "Play", label = "Playback position", format = (time: number) => time.toFixed(1) + "s" }: {
    duration: number;
    value?: number;
    playing?: boolean;
    speed?: number;
    autoplay?: boolean;
    loop?: boolean;
    step?: number;
    startLabel?: string;
    label?: string;
    format?: (time: number) => string;
  } = $props();

  const end = $derived(value >= duration);
  // Keep whole steps aligned with completed work when the reader pauses mid-step.
  const position = $derived(!loop && Number.isInteger(step) ? Math.floor(value / step) * step : value);
  const fraction = $derived(duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0);
  const action = $derived(playing ? "Pause" : end ? "Replay" : value === 0 ? startLabel : "Play");

  let controls: HTMLDivElement;
  let touched = false;
  let resume = false;

  function pause() {
    touched = true;
    resume = playing = false;
  }

  onMount(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !autoplay;
    let pending = autoplay && !motion.matches;
    function sync() {
      if (!visible || document.hidden) {
        if (loop && playing) resume = true;
        playing = false;
      } else if (resume || (pending && !touched && duration > 0)) {
        if (pending) value = 0;
        pending = resume = false;
        playing = true;
      }
    }
    const stop = () => { if (motion.matches) pause(); };
    const observe = autoplay && window.IntersectionObserver ? new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .45;
      sync();
    }, { threshold: .45 }) : null;
    observe?.observe(controls.closest('[data-slot="frame"]') ?? controls);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", stop);
    return () => {
      observe?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", stop);
    };
  });

  function toggle() {
    if (playing) return pause();
    touched = true;
    if (end) value = 0;
    playing = true;
  }

  function advance(event: KeyboardEvent) {
    if (!loop || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    pause();
    const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
    const next = forward ? Math.floor(value / step) + 1 : Math.ceil(value / step) - 1;
    value = Math.max(0, Math.min(duration, next * step));
  }

  $effect(() => {
    if (!playing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame: number;
    let last = performance.now();
    let hold = 0;
    function tick(now: number) {
      const delta = now - last;
      if (delta > 0 && (!reduced || delta >= 200)) {
        if (value < duration) value = Math.min(duration, value + delta * speed / 1000);
        else if ((hold += delta) >= 1400) {
          value = 0;
          hold = 0;
        }
        last = now;
      }
      if (value >= duration && (!loop || reduced || touched)) playing = false;
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

<div data-slot="playback" class:loop bind:this={controls}>
  <Button size={loop ? "icon" : "sm"} variant={loop ? "ghost" : "default"} class={loop ? "" : "w-22"}
    aria-label={action} title={loop ? action : undefined} onclick={toggle} disabled={duration <= 0}>
    {#if playing}<Pause/>{:else if end}<RotateCcw/>{:else}<Play/>{/if}
    {#if !loop}{action}{/if}
  </Button>
  <input type="range" min="0" max={duration} step={loop ? .01 : step} onkeydown={advance} value={position} style:--fill={100 * fraction + "%"}
    aria-label={label} aria-valuetext={format(value)}
    onpointerdown={pause}
    oninput={e => { pause(); value = e.currentTarget.valueAsNumber; }}/>
  <span class="clock"><span aria-hidden="true">{format(duration)}</span><span>{format(value)}</span></span>
</div>

<style>
  [data-slot="playback"] { display: flex; gap: 16px; align-items: center; }
  [data-slot="playback"].loop { gap: 10px; color: var(--ink-2); }
  .loop .clock { font: 500 var(--text-caption)/1.4 var(--mono); }
  .loop input { --track: 2px; --thumb: 10px; --knob: var(--ink-2); }
  .clock { display: grid; font-size: var(--text-label); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: end; }
  .clock span { grid-area: 1 / 1; }
  .clock span:first-child { visibility: hidden; }
  input {
    --rail: linear-gradient(to right, var(--ink) var(--fill), var(--segment-track) var(--fill));
    --knob: light-dark(white, #f4f4f2);
    cursor: pointer; min-width: 0; flex: 1; appearance: none; height: 32px; background: transparent; touch-action: pan-y;
  }
  input::-webkit-slider-runnable-track { height: var(--track, 4px); border-radius: 4px; background: var(--rail); }
  input::-moz-range-track { height: var(--track, 4px); border-radius: 4px; background: var(--rail); }
  input::-webkit-slider-thumb {
    appearance: none; width: var(--thumb, 15px); height: var(--thumb, 15px); margin-top: calc((var(--track, 4px) - var(--thumb, 15px)) / 2);
    border-radius: 50%; background: var(--knob); box-shadow: var(--segment-shadow), 0 0 0 1px rgb(0 0 0 / .1);
  }
  input::-moz-range-thumb {
    width: var(--thumb, 15px); height: var(--thumb, 15px); border: 0; border-radius: 50%;
    background: var(--knob); box-shadow: var(--segment-shadow), 0 0 0 1px rgb(0 0 0 / .1);
  }
  @media (scripting: none), print { [data-slot="playback"] { display: none; } }
</style>
