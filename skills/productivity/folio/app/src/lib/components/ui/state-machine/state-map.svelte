<script lang="ts">
  import type { State, Edge, Model, Snapshot } from "./model";
  let { states, edges, model, snapshot, send }: {
    states: readonly State[]; edges: readonly Edge[]; model: Model; snapshot: Snapshot; send: (event: string) => void;
  } = $props();

  // Loops and multiple events on one connection need distinct labels. Use the region view for those.
  const mapped = $derived(states.every(s => s.row !== undefined && s.col !== undefined && !s.states) &&
    new Set(states.map(s => s.row + ":" + s.col)).size === states.length &&
    edges.every(e => e.from !== e.to) && new Set(edges.map(e => [e.from, e.to].sort().join("."))).size === edges.length);
  const cols = $derived(Math.max(...states.map(s => s.col ?? 0)) + 1);
  const rows = $derived(Math.max(...states.map(s => s.row ?? 0)) + 1);
  let measured = $state(0);
  const width = $derived(measured || 360);
  const box = $derived(Math.max(72, Math.min(132, width * .64 / cols)));
  const height = $derived(rows * 112);
  const x = (node: State) => cols === 1 ? width / 2 : (box + 8) / 2 + node.col! * (width - box - 8) / (cols - 1);
  const y = (node: State) => (node.row! + .5) * 112;
  const pct = (v: number) => v / width * 100 + "%";

  // Diagonal links leave horizontally and turn into the target's vertical port.
  function connect(edge: Edge) {
    const from = model.nodes.get(edge.from)!;
    const to = model.nodes.get(edge.to)!;
    const dx = Math.sign(x(to) - x(from));
    const dy = Math.sign(y(to) - y(from));
    const a = x(from) + dx * (box / 2 + 4);
    const b = y(from) + (dx ? 0 : dy * 25);
    const c = x(to) - (dy ? 0 : dx * (box / 2 + 4));
    const d = y(to) - dy * 25;
    const line = dx && dy
      ? 'H' + (c - dx * 10) + 'q' + (dx * 10) + ' 0 ' + (dx * 10) + ' ' + (dy * 10) + 'V' + d
      : 'L' + c + ' ' + d;
    const arrow = dy ? 'm-4 ' + (-dy * 5) + 'L' + c + ' ' + d + 'l4 ' + (-dy * 5)
      : 'm' + (-dx * 5) + ' -4L' + c + ' ' + d + 'l' + (-dx * 5) + ' 4';
    return { path: 'M' + a + ' ' + b + line + arrow, left: pct((a + c) / 2), top: dx ? b : (b + d) / 2, horizontal: !!dx };
  }
</script>

{#snippet eventButton(edge: Edge, showTarget = false)}
  {@const enabled = model.enabled(snapshot, edge)}
  <button type="button" disabled={!enabled} onclick={() => send(edge.event)}
    title={enabled ? model.nodes.get(edge.to)?.label : model.active(snapshot, edge.from) ? edge.blocked : undefined}>
    {edge.event}{#if showTarget}<span>→ {model.nodes.get(edge.to)?.label}</span>{/if}
  </button>
{/snippet}

{#snippet region(nodes: readonly State[], parallel = false)}
  <div class="region" class:parallel>
    {#each nodes.filter(n => n.type !== "final") as node}
      {@const outgoing = model.outgoing.get(node.id) ?? []}
      <div class="branch" class:group={node.states} class:active={model.active(snapshot, node.id)}>
        <div class="line">
          <span>{node.label}</span>
          {#if outgoing.length}
            <div class="actions">
              {#each outgoing as edge}{@render eventButton(edge, true)}{/each}
            </div>
          {/if}
        </div>
        {#if node.states}{@render region(node.states, node.type === "parallel")}{/if}
        {#if node.done}<small>When complete → {model.nodes.get(node.done)?.label}</small>{/if}
      </div>
    {/each}
    {#if nodes.some(n => n.type === "final")}
      <div class="ends">
        {#each nodes.filter(n => n.type === "final") as node}
          <span class:active={model.active(snapshot, node.id)}>{node.label}</span>
        {/each}
      </div>
    {/if}
  </div>
{/snippet}

{#if mapped}
  <div class="scroll">
    <div class="map" bind:clientWidth={measured} style:min-width={cols * 99 + "px"} style:height={height + "px"}>
      <svg viewBox={"0 0 " + width + " " + height} preserveAspectRatio="none" aria-hidden="true">
        {#each edges as edge}
          <path d={connect(edge).path} class:on={model.enabled(snapshot, edge)}/>
        {/each}
      </svg>
      {#each states as node}
        <span class="node" class:active={model.active(snapshot, node.id)} style:left={pct(x(node))}
          style:top={y(node) + "px"} style:width={pct(box)}>{node.label}</span>
      {/each}
      {#each edges as edge}
        {@const point = connect(edge)}
        <div class="event" class:across={point.horizontal} style:left={point.left} style:top={point.top + "px"}>
          {@render eventButton(edge)}
        </div>
      {/each}
    </div>
  </div>
{:else}
  {@render region(states)}
{/if}

<style>
  .scroll { overflow-x: auto; }
  .map { position: relative; }
  svg { width: 100%; height: 100%; display: block; }
  path { fill: none; stroke: color-mix(in srgb, var(--ink) 24%, transparent); stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.5; }
  .on { stroke: var(--blue); }
  .node, .event { position: absolute; translate: -50% -50%; }
  .node {
    display: grid; place-items: center; padding: 0 3px; height: 42px; text-align: center; font-weight: 500;
    border-radius: 9px; color: var(--ink-2); border: 1px solid color-mix(in srgb, var(--ink) 19%, transparent);
    font-size: var(--text-small); line-height: 1.15; overflow-wrap: anywhere;
  }
  .node.active { border-color: var(--blue); color: var(--blue); background: var(--blue-bg); box-shadow: 0 0 0 2px var(--blue-bg); }
  button {
    position: relative; padding: 4px 8px; border-radius: 6px; font-size: var(--text-label); font-weight: 500;
    color: var(--muted); background: var(--paper); touch-action: manipulation; white-space: nowrap;
  }
  button:enabled { color: var(--on-accent); background: var(--blue); cursor: pointer; }
  button:enabled::after { content: ""; position: absolute; inset: -6px -2px; }
  button:enabled:active { opacity: .8; }
  .region { display: grid; gap: 10px; font-size: var(--text-label); color: var(--muted); }
  .parallel { grid-template-columns: repeat(auto-fit, minmax(min(100%, 114px), 1fr)); }
  .branch, .ends > span { border: 1px solid var(--line); border-radius: 8px; padding: 7px 10px; min-width: 0; }
  .branch.group { display: grid; gap: 8px; padding: 10px; }
  .branch.active, .ends > .active { border-color: var(--blue); }
  .line, .actions, .ends { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
  .line > span { font-weight: 550; margin-right: auto; }
  .active > .line > span, .ends > .active { color: var(--blue); }
  small { color: var(--ink-2); font-size: var(--text-caption); }
  .line button { white-space: normal; text-align: left; }
  button span { margin-left: 4px; }
  .ends > span { flex: 1; text-align: center; overflow-wrap: anywhere; }
  .parallel > .group { background: var(--code-bg); align-content: start; }
  .parallel .branch:not(.group) { padding: 0; border: none; }
  .parallel .line { justify-content: center; }
  .parallel .line > span { width: 100%; text-align: center; }
  .parallel > .group > .line > span { font-weight: 600; }
  .parallel .region { gap: 8px; }
  .parallel button:disabled { background: transparent; }
  @container (max-width: 490px) {
    .parallel .branch.group { padding: 7px 3px; }
    .region { gap: 7px; }
    .ends > span { padding-inline: 2px; }
    .node, button, .region { font-size: var(--text-caption); }
    .across { translate: -50% calc(-100% - 26px); }
    button { padding-inline: 5px; }
  }
  @media (scripting: none), print {
    button:enabled { background: var(--paper); color: var(--blue); cursor: default; pointer-events: none; }
  }
</style>
