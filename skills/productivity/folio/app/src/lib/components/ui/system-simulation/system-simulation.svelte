<script lang="ts">
  import type { Snippet } from "svelte";

  type Node = { id: string; label: string; value: string | number };

  let { nodes, edges, active = -1, label = "System state", controls }: {
    nodes: readonly Node[];
    edges: readonly { from: string; to: string }[];
    active?: number;
    label?: string;
    controls?: Snippet;
  } = $props();

  // Connect neighbours directly. Route longer links over the nodes, one track per link.
  const routes = $derived.by(() => {
    const ids = new Map(nodes.map((node, i) => [node.id, i]));
    const links = [];
    let tracks = 0;
    for (const [i, edge] of edges.entries()) {
      const a = ids.get(edge.from);
      const b = ids.get(edge.to);
      if (a == null || b == null || a === b) continue;
      const distance = Math.abs(a - b);
      links.push({
        i, start: Math.min(a, b), distance, reverse: a > b,
        track: distance === 1 ? 0 : ++tracks
      });
    }
    return { links, tracks };
  });
</script>

<div data-slot="system-simulation" role="group" aria-label={label}>
  {#if nodes.length}
    <div class="scroll">
      <div class="map" style:--count={nodes.length} style:--tracks={routes.tracks}>
        {#each routes.links as link}
          <div class="link" aria-hidden="true" class:active={link.i === active}
            class:reverse={link.reverse} class:bridge={link.track > 0}
            style:--start={link.start} style:--distance={link.distance} style:--track={link.track}></div>
        {/each}
        {#each nodes as node (node.id)}
          <div class="node" class:target={edges[active]?.to === node.id}>
            <span>{node.label}</span>
            <b>{node.value}</b>
          </div>
        {/each}
      </div>
    </div>
  {/if}
  {@render controls?.()}
</div>

<style>
  [data-slot="system-simulation"] {
    display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr);
    font: 400 var(--text-label)/1.4 var(--sans); container-type: inline-size;
  }
  .scroll { overflow-x: auto; scrollbar-width: thin; overscroll-behavior-inline: contain; }
  .map {
    --gap: clamp(26px, 9cqi, 68px); --pitch: calc((100% + var(--gap)) / var(--count));
    --overhead: calc(var(--tracks) * 14px);
    display: grid; position: relative; grid-template-columns: repeat(var(--count), 1fr);
    gap: var(--gap); padding-top: var(--overhead);
    min-width: calc(var(--count) * (4rem + var(--gap)) - var(--gap));
  }
  .node {
    padding: 10px 4px; text-align: center; border: 1px solid var(--line); border-radius: 9px;
    overflow-wrap: anywhere; font-variant-numeric: tabular-nums; color: var(--ink);
  }
  .node span { display: block; color: var(--ink-2); font-size: var(--text-caption); margin-bottom: 3px; }
  .node b { font-weight: 550; font-size: var(--text-small); }
  .target { border-color: var(--blue); color: var(--blue); }
  .link {
    position: absolute; top: calc((100% + var(--overhead)) / 2);
    left: calc((var(--start) + 1) * var(--pitch) - var(--gap) + 5px);
    width: calc(var(--gap) - 10px); border-top: 1.5px solid; color: var(--muted);
  }
  .reverse { transform: scaleX(-1); }
  .link::after {
    position: absolute; content: ""; right: 0; top: -4px; width: 7px; height: 7px;
    border-top: 1.5px solid; border-right: 1.5px solid; transform: rotate(45deg);
  }
  .bridge {
    --height: calc(var(--track) * 14px);
    top: calc(var(--overhead) - var(--height)); height: calc(var(--height) - 4px);
    left: calc((var(--start) + .5) * var(--pitch) - var(--gap) / 2);
    width: calc(var(--distance) * var(--pitch));
    border-inline: 1.5px solid; border-radius: 5px 5px 0 0;
  }
  .bridge::after { top: auto; right: -4px; bottom: 0; transform: rotate(135deg); }
  .active { color: var(--blue); z-index: 1; }
</style>
