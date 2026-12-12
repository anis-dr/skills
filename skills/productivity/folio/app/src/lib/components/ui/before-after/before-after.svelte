<script lang="ts">
  import type { Snippet } from "svelte";
  import ChevronsLeftRight from "@lucide/svelte/icons/chevrons-left-right";

  let { before, after, labels = ["Before", "After"], value = $bindable(50), label = "Image comparison" }: {
    before: Snippet;
    after: Snippet;
    labels?: readonly [string, string];
    value?: number;
    label?: string;
  } = $props();

  const split = $derived(Math.max(0, Math.min(100, value)));
</script>

<div data-slot="before-after" style:--split={split + "%"}>
  <div class="image">{@render after()}</div>
  <div class="image previous">{@render before()}</div>
  <span class="tag left" class:away={split < 18}>{labels[0]}</span>
  <span class="tag right" class:away={split > 82}>{labels[1]}</span>
  <div class="divider">
    <span><ChevronsLeftRight size={19}/></span>
  </div>
  <input type="range" min="0" max="100" step="1" bind:value aria-label={label}
    aria-valuetext={split + "% " + labels[0] + ", " + (100 - split) + "% " + labels[1]}/>
</div>

<style>
  [data-slot="before-after"] {
    position: relative; isolation: isolate; overflow: hidden; border-radius: var(--radius);
    background: var(--grey-bg); user-select: none; container-type: inline-size;
  }
  .image { pointer-events: none; }
  .image > :global(img), .image > :global(svg) { display: block; width: 100%; height: auto; }
  .previous { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--split)) 0 0); }
  .divider { position: absolute; inset-block: 0; left: var(--split); width: 2px; translate: -50% 0; background: white; box-shadow: 0 0 3px #0004; }
  .divider span {
    position: absolute; top: 50%; translate: calc(-50% + 1px) -50%; display: grid; place-items: center;
    width: 38px; height: 38px; border-radius: 50%; color: #20201f; background: white; box-shadow: 0 1px 3px #0003, 0 4px 15px #0002;
  }
  input {
    position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0;
    cursor: ew-resize; touch-action: pan-y; appearance: none; direction: ltr;
  }
  input::-webkit-slider-thumb { appearance: none; width: 1px; }
  input::-moz-range-thumb { width: 1px; }
  [data-slot="before-after"]:has(input:focus-visible) .divider span { outline: 3px solid var(--blue); outline-offset: 2px; }
  .tag {
    position: absolute; top: clamp(10px, 3cqw, 18px); max-width: 41%; border-radius: 6px;
    padding: 4px 9px; color: white; background: #151514af; backdrop-filter: blur(12px);
    font: 550 var(--text-caption)/1.4 var(--sans); overflow-wrap: anywhere;
  }
  .left { left: clamp(10px, 3cqw, 18px); }
  .right { right: clamp(10px, 3cqw, 18px); }
  .away { opacity: 0; }
  @media (prefers-reduced-motion: no-preference) {
    .tag { transition: opacity var(--dur-short); }
    .divider span { transition: scale var(--dur-micro) var(--ease-out); }
    [data-slot="before-after"]:has(input:active) .divider span { scale: .92; }
  }
  @media (scripting: none), print { input, .divider span { display: none; } }
</style>
