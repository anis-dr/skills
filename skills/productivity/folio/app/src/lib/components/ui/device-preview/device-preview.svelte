<script lang="ts">
  import type { Snippet } from "svelte";
  import Monitor from "@lucide/svelte/icons/monitor";
  import Smartphone from "@lucide/svelte/icons/smartphone";

  type Device = "browser" | "phone";
  let { title, children, device = $bindable<Device>("browser"), phoneWidth = 320 }: {
    title: string; children: Snippet<[Device]>; device?: Device; phoneWidth?: number;
  } = $props();
</script>

<div data-slot="device-preview" style:--phone-width={phoneWidth + "px"}>
  <div class="picker" role="group" aria-label="Preview device">
    <button type="button" aria-pressed={device === "browser"} onclick={() => device = "browser"}>
      <Monitor size={15}/>Browser
    </button>
    <button type="button" aria-pressed={device === "phone"} onclick={() => device = "phone"}>
      <Smartphone size={15}/>Phone
    </button>
  </div>
  <div class="surround" class:phone={device === "phone"}>
    <div class="window">
      <div class="top">
        {#if device === "browser"}
          <div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
        {/if}
        <span>{title}</span>
      </div>
      <div class="viewport">{@render children(device)}</div>
      {#if device === "phone"}<div class="bar" aria-hidden="true"></div>{/if}
    </div>
  </div>
</div>

<style>
  [data-slot="device-preview"] { position: relative; }
  .picker { display: flex; gap: 2px; width: fit-content; margin: 0 auto 16px; border-radius: 10px; padding: 2px; background: var(--segment-track); }
  button {
    display: flex; align-items: center; justify-content: center; gap: 6px; font-size: var(--text-label); font-weight: 500;
    width: 100px; padding: 6px 8px; line-height: 1.5; color: var(--muted); cursor: pointer; border-radius: 8px;
  }
  button:hover { color: var(--ink); }
  button[aria-pressed="true"] { color: var(--ink); background: var(--segment-thumb); box-shadow: var(--segment-shadow); }
  .surround {
    width: 100%; margin-inline: auto; border-radius: var(--radius); background: var(--paper);
    border: 1px solid color-mix(in srgb, var(--ink) 15%, transparent);
    box-shadow: 0 6px 24px -12px rgb(0 0 0 / .18), 0 1px 3px rgb(0 0 0 / .04);
  }
  .window { border-radius: calc(var(--radius) - 1px); overflow: clip; background: var(--paper); }
  .phone { width: min(92%, var(--phone-width)); padding: 6px; background: #2b2b2a; border-radius: 30px; border-color: #151514; }
  .phone .window { border-radius: 24px; }
  .top {
    display: flex; align-items: center; justify-content: center; padding: 9px 56px; position: relative;
    border-bottom: 1px solid var(--line); background: var(--code-bg); font: 500 var(--text-caption)/1.5 var(--sans);
  }
  .top span { color: var(--ink-2); text-overflow: ellipsis; white-space: nowrap; overflow: hidden; }
  .phone .top { background: var(--paper); padding-inline: 18px; padding-block: 12px; }
  .dots { display: flex; gap: 4px; position: absolute; left: 12px; }
  .dots i { width: 8px; height: 8px; background: var(--segment-track); border-radius: 50%; }
  .viewport { container: preview / inline-size; }
  .bar { width: 30%; margin: 12px auto 7px; height: 4px; background: var(--ink); border-radius: 3px; }
  @media (prefers-reduced-motion: no-preference) { .surround { transition: width var(--dur-medium) var(--ease-out), border-radius var(--dur-medium); } }
  @media (scripting: none), print { .picker { display: none; } }
</style>
