<script lang="ts">
  import type { Snippet } from "svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import { Button } from "../button";
  import { Frame } from "../frame";

  type Node = { id: string; label: string; col: number; row: number; detail: string };
  type Edge = { from: string; to: string; label: string; dashed?: boolean };
  let { nodes, edges, route, label = "Request path", interval = 1600, controls, active = $bindable() }: {
    nodes: readonly Node[]; edges: readonly Edge[]; route: readonly string[];
    label?: string; interval?: number; controls?: Snippet; active?: string;
  } = $props();

  const cols = $derived(1 + Math.max(0, ...nodes.map(n => n.col)));
  const rows = $derived(1 + Math.max(0, ...nodes.map(n => n.row)));
  const byId = $derived(new Map(nodes.map(n => [n.id, n])));
  const selected = $derived(byId.get(active ?? route[0]) ?? nodes[0]);
  const rowHeight = 94;
  let measured = $state(0);
  const width = $derived(measured || cols * 106);
  const cell = $derived(width / cols);
  const boxWidth = $derived(Math.min(136, cell * .73));
  const boxHeight = 44;
  const centerX = (node: Node) => (node.col + .5) * cell;
  const centerY = (node: Node) => (node.row + .5) * rowHeight;
  let step = $state(0);
  let playing = $state(false);
  const hop = $derived(step > 0 && route[step] === selected?.id
    ? edges.find(e => e.from === route[step - 1] && e.to === route[step]) : undefined);
  function highlighted(edge: Edge) {
    if (hop || !selected) return false;
    if (route.length < 2 || !route.includes(selected.id)) return edge.from === selected.id;
    if (selected.id !== route[0] && edge.from !== selected.id) return false;
    return route.some((from, i) => from === edge.from && route[i + 1] === edge.to);
  }

  // The ray intersects the nearer side of each node. The extra gap keeps the arrow clear of the border.
  function segment(a: Node, b: Node) {
    const dx = centerX(b) - centerX(a);
    const dy = centerY(b) - centerY(a);
    const len = Math.hypot(dx, dy);
    const gap = Math.min(boxWidth / (2 * Math.abs(dx)), boxHeight / (2 * Math.abs(dy))) + 4 / len;
    return {
      x: centerX(a) + gap * dx, y: centerY(a) + gap * dy,
      length: Math.max(0, len * (1 - 2 * gap)), angle: Math.atan2(dy, dx) * 180 / Math.PI,
    };
  }
  function inspect(id: string) {
    playing = false;
    step = 0;
    active = id;
  }
  function advance() {
    step = (step + 1) % route.length;
    active = route[step];
    if (step === route.length - 1) playing = false;
  }
  function toggle() {
    if (playing) { playing = false; return; }
    if (step === route.length - 1 || !step) {
      step = 0;
      active = route[0];
    }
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

<div data-slot="architecture-diagram">
  <Frame {label} inset={false}>
    {#snippet header()}
      <div class="top">
        {#if controls}{@render controls()}{:else}<strong>{label}</strong>{/if}
        {#if route.length > 1}
          <div class="actions">
            <Button size="sm" variant="outline" class="w-20" onclick={toggle}>
              {#if playing}<Pause/>Pause{:else}<Play/>Trace{/if}
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Next hop" onclick={() => { playing = false; advance(); }}><ArrowRight/></Button>
          </div>
        {/if}
      </div>
      <strong class="static-label">{label}</strong>
    {/snippet}
    <div class="scroll">
      <div class="map" bind:clientWidth={measured} style:min-width={cols * 106 + "px"} style:height={rows * rowHeight + "px"}>
        <svg viewBox={"0 0 " + width + " " + rows * rowHeight} preserveAspectRatio="none" aria-hidden="true">
          {#each edges as edge}
            {@const from = byId.get(edge.from)}
            {@const to = byId.get(edge.to)}
            {#if from && to && from !== to}
              {@const line = segment(from, to)}
              <g transform={"translate(" + line.x + " " + line.y + ") rotate(" + line.angle + ")"}
                class:hot={edge === hop} class:near={highlighted(edge)}>
                <path d={"M0 0H" + line.length} stroke-dasharray={edge.dashed ? "4 4" : undefined}/>
                <path d={"M" + (line.length - 5) + " -4l5 4-5 4"}/>
              </g>
            {/if}
          {/each}
        </svg>
        {#each nodes as node (node.id)}
          <button type="button" style:left={centerX(node) / width * 100 + "%"} style:top={centerY(node) + "px"}
            style:width={boxWidth / width * 100 + "%"} style:height={boxHeight + "px"}
            aria-pressed={selected?.id === node.id} onclick={() => inspect(node.id)}>{node.label}</button>
        {/each}
      </div>
    </div>
    {#snippet footer()}
      <div class="descriptions">
        {#each nodes as node}
          <div class:shown={!hop && selected === node}>
            <strong>{node.label}</strong> {node.detail}
          </div>
        {/each}
        {#each edges as edge}
          <div class:shown={hop === edge}>
            <strong>{byId.get(edge.from)?.label} → {byId.get(edge.to)?.label}</strong> {edge.label}
          </div>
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
  .static-label { display: none; }
  .scroll { overflow-x: auto; }
  .map { position: relative; background: radial-gradient(circle, var(--line) .8px, transparent 1px) center / 16px 16px; }
  .map svg { width: 100%; height: 100%; display: block; }
  .map g { stroke: color-mix(in srgb, var(--muted) 65%, var(--line)); stroke-width: 1.5; fill: none; stroke-linecap: round; stroke-linejoin: round; }
  .map .near, .map .hot { stroke: var(--blue); }
  .map .hot { stroke-width: 2; }
  .map button {
    position: absolute; translate: -50% -50%; background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 16%, var(--paper));
    border-radius: 9px; box-shadow: 0 1px 3px rgb(0 0 0 / .05); cursor: pointer;
    font-size: var(--text-label); font-weight: 550; padding-inline: 4px; line-height: 1.25; overflow-wrap: anywhere;
  }
  .map button:hover { border-color: var(--blue); }
  .map button[aria-pressed="true"] { color: var(--blue); border-color: var(--blue); box-shadow: 0 0 0 3px var(--blue-bg); }
  .descriptions { display: grid; color: var(--ink-2); font-size: var(--text-label); }
  .descriptions div { grid-area: 1 / 1; visibility: hidden; }
  .descriptions .shown { visibility: visible; }
  strong { color: var(--ink); font-weight: 600; margin-right: 5px; }
  @container (max-width: 430px) { .map button { font-size: var(--text-caption); } }
  @media (prefers-reduced-motion: no-preference) {
    .map button { transition: color var(--dur-short), border-color var(--dur-short), box-shadow var(--dur-short); }
  }
  @media (scripting: none), print {
    .top { display: none; }
    .static-label { display: inline; }
    .descriptions { gap: 8px; }
    .descriptions div { grid-area: auto; visibility: visible; }
  }
</style>
