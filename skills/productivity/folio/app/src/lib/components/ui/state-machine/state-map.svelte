<script lang="ts">
  import { Button } from "../button";
  import { D2Diagram, edgeId, type Diagram } from "../d2-diagram";
  import type { State, Edge, Model, Snapshot } from "./model";

  let { diagram, label, states, edges, model, snapshot, send }: {
    diagram?: Diagram; label: string; states: readonly State[]; edges: readonly Edge[];
    model: Model; snapshot: Snapshot; send: (event: string) => void;
  } = $props();

  const events = $derived([...new Set(edges.map(e => e.event))]);
  const enabled = $derived(edges.filter(e => model.enabled(snapshot, e)));
  const target = (id: string) => model.nodes.get(id)?.diagramId ?? id;
  const current = $derived(model.describe(snapshot).map(n => target(n.id)));
  const links = $derived.by(() => {
    const ids = new Map(diagram?.ids);
    const actions = new Map<string, string>();
    if (diagram) for (const e of edges) {
      const key = edgeId(target(e.from), target(e.to));
      if (!ids.has(key)) throw Error(label + ' has no D2 transition "' + key + '"');
      if (!enabled.includes(e)) continue;
      // Multiple actions may share a target. Keep ambiguous choices in the action bar.
      actions.set(key, actions.has(key) ? "" : e.event);
    }
    return actions;
  });
  const selectable = $derived(Object.fromEntries([...links].filter(([, event]) => event)
    .map(([id, event]) => [id, "Send " + event])));
</script>

{#snippet eventButton(edge: Edge)}
  {@const enabled = model.enabled(snapshot, edge)}
  <button type="button" disabled={!enabled} onclick={() => send(edge.event)}
    title={enabled ? model.nodes.get(edge.to)?.label : model.active(snapshot, edge.from) ? edge.blocked : undefined}>
    {edge.event}<span>→ {model.nodes.get(edge.to)?.label}</span>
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
              {#each outgoing as edge}{@render eventButton(edge)}{/each}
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

{#if diagram}
  <div class="chart">
    <D2Diagram {diagram} {label} active={current} highlight={[...current, ...links.keys(), ...enabled.map(e => target(e.to))]}
      {selectable} onselect={id => { const event = links.get(id); if (event) send(event); }}/>
  </div>
  <div class="events" role="group" aria-label="Events">
    {#each events as event}
      <Button size="sm" variant="outline" disabled={!enabled.some(e => e.event === event)}
        onclick={() => send(event)}>{event}</Button>
    {/each}
  </div>
{:else}
  {@render region(states)}
{/if}

<style>
  .chart { margin-inline: calc(-1 * var(--inset) + 4px); }
  .events { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 14px; }
  .events :global(button) { flex: 1 0 auto; max-width: 114px; }
  @container (max-width: 390px) {
    .events { margin-inline: -8px; }
    .events :global(button) { padding-inline: 6px; }
  }
  @container (max-width: 310px) {
    .events :global(button) { padding-inline: 3px; font-size: var(--text-caption); }
  }
  .line button {
    position: relative; padding: 4px 8px; border-radius: 6px; font-size: var(--text-label); font-weight: 500;
    color: var(--muted); background: var(--paper); touch-action: manipulation; white-space: nowrap;
  }
  .line button:enabled { color: var(--on-accent); background: var(--blue); cursor: pointer; }
  .line button:enabled::after { content: ""; position: absolute; inset: -6px -2px; }
  .line button:enabled:active { opacity: .8; }
  .region { display: flex; flex-direction: column; gap: 10px; font-size: var(--text-label); color: var(--muted); }
  .branch, .ends > span { border: 1px solid var(--line); border-radius: 8px; padding: 7px 10px; min-width: 0; }
  .branch.group { display: flex; flex-direction: column; gap: 8px; padding: 10px; }
  .branch.active, .ends > .active { border-color: var(--blue); }
  .line, .actions, .ends { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
  .line > span { font-weight: 550; margin-right: auto; }
  .active > .line > span, .ends > .active { color: var(--blue); }
  small { color: var(--ink-2); font-size: var(--text-caption); }
  .line button { white-space: normal; text-align: left; }
  .line button span { margin-left: 4px; }
  .ends > span { flex: 1; text-align: center; overflow-wrap: anywhere; }
  .parallel > .group { background: var(--code-bg); align-content: start; }
  .parallel .branch:not(.group) { padding: 0; border: none; }
  .parallel > .group > .line > span { font-weight: 600; }
  .parallel .region { gap: 8px; }
  .parallel button:disabled { background: transparent; }
  @container (max-width: 490px) {
    .parallel .branch.group { padding: 7px 3px; }
    .region { gap: 7px; }
    .ends > span { padding-inline: 2px; }
    .line button, .region { font-size: var(--text-caption); }
    .line button { padding-inline: 5px; }
  }
  @media (scripting: none), print {
    .line button:enabled { background: var(--paper); color: var(--blue); cursor: default; pointer-events: none; }
  }
</style>
