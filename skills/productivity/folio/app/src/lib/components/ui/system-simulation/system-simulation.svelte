<script lang="ts">
  import type { Snippet } from "svelte";
  import { D2Diagram, edgeId, type Diagram } from "../d2-diagram";

  let { diagram, nodes, edges, active = -1, label = "System state", controls }: {
    diagram: Diagram;
    nodes: readonly { id: string; value: string | number }[];
    edges: readonly { from: string; to: string }[];
    active?: number;
    label?: string;
    controls?: Snippet;
  } = $props();

  const transfer = $derived(edges[active]);
  const values = $derived(Object.fromEntries(nodes.map(node => [node.id, node.value])));
</script>

<div data-slot="system-simulation">
  <D2Diagram {diagram} {label} {values} active={transfer ? [transfer.to] : []}
    highlight={transfer ? [transfer.from, edgeId(transfer.from, transfer.to)] : []}/>
  {@render controls?.()}
</div>
