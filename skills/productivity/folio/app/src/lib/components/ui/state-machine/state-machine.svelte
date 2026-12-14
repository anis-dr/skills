<script lang="ts">
  import { tick, untrack } from "svelte";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import Play from "@lucide/svelte/icons/play";
  import Pause from "@lucide/svelte/icons/pause";
  import { Button } from "../button";
  import { Frame } from "../frame";
  import type { Diagram } from "../d2-diagram";
  import StateMap from "./state-map.svelte";
  import { compile, type Context, type Edge, type Scenario, type Snapshot, type State, type View } from "./model";

  let { states, transitions, diagram, initial, value = $bindable(), label = "State", context = {}, scenarios = [],
    interval = 1200, ontransition, onchange }: {
    states: readonly State[]; transitions: readonly Edge[]; initial: string; diagram?: Diagram;
    value?: string; label?: string; context?: Context; scenarios?: readonly Scenario[]; interval?: number;
    ontransition?: (edge: Edge) => void; onchange?: (view: View) => void;
  } = $props();

  const model = $derived(compile(states, transitions, initial, context));
  type Entry = { snapshot: Snapshot; event?: string };
  function origin(id?: string): Entry {
    if (id && id !== initial && states.some(s => s.id === id && !s.states)) {
      return { snapshot: model.machine.resolveState({ value: id, context: model.start.context }) };
    }
    return { snapshot: model.start };
  }
  // Keep the original XState snapshots intact. Rewinding also restores guards and context.
  let trail = $derived<Entry[]>([origin(untrack(() => value))]);
  let position = $state(0);
  const cursor = $derived(Math.min(position, trail.length - 1));
  const current = $derived(trail[cursor]);
  const snapshot = $derived(current.snapshot);
  const active = $derived(model.describe(snapshot));
  const ids = $derived(active.map(s => s.id));
  const nodes = $derived([...model.nodes.values()]);
  const blocked = $derived(transitions.filter(e => e.blocked && model.active(snapshot, e.from) && !snapshot.can({ type: e.event })));
  let history: HTMLDivElement;
  let choice = $state(0);
  let playing = $state(false);
  let paused = $state(false);
  const scenario = $derived(scenarios[choice]);

  function stop() {
    playing = false;
    paused = false;
  }
  function visit(index: number) {
    position = index;
    value = ids.join(",");
    onchange?.({ active: ids, context: snapshot.context, event: current.event });
    tick().then(() => {
      const selected = history?.children[index] as HTMLElement | undefined;
      if (!selected) return;
      const left = selected.offsetLeft, right = left + selected.offsetWidth;
      if (left < history.scrollLeft) history.scrollLeft = left;
      if (right > history.scrollLeft + history.clientWidth) history.scrollLeft = right - history.clientWidth;
    });
  }
  function rewind(index: number) {
    stop();
    visit(index);
  }
  function reset() {
    trail = [origin()];
    rewind(0);
  }
  function advance(event: string) {
    const next = model.advance(snapshot, event);
    if (!next) return stop();
    trail = [...trail.slice(0, cursor + 1), next];
    visit(cursor + 1);
    next.edges.forEach(edge => ontransition?.(edge));
  }
  function send(event: string) {
    stop();
    advance(event);
  }
  function toggle() {
    if (playing) {
      playing = false;
      paused = true;
    } else {
      if (!paused) reset();
      paused = false;
      playing = true;
    }
  }
  $effect(() => {
    if (!playing) return;
    const event = scenario?.events[cursor];
    if (!event) return stop();
    const timer = setTimeout(() => advance(event), interval);
    return () => clearTimeout(timer);
  });
  $effect(() => {
    // A bound flat state can also be set by another figure in the document.
    if (value !== undefined && value !== ids.join(",") && states.some(s => s.id === value && !s.states)) {
      stop();
      trail = [origin(value)];
      position = 0;
    }
  });
</script>

<svelte:document onvisibilitychange={() => { if (document.hidden && playing) toggle(); }}/>

<div data-slot="state-machine">
  <Frame {label}>
    {#snippet header()}
      <div class="top">
        <span>{label}</span>
        {#each Object.entries(snapshot.context) as [key, count]}
          <span class="field">{key} <b>{String(count)}</b></span>
        {/each}
        <Button size="icon-sm" variant="ghost" aria-label="Undo event" title="Undo event" disabled={!cursor} onclick={() => rewind(cursor - 1)}><Undo2/></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Reset state" title="Reset state" disabled={!playing && trail.length === 1 && snapshot === model.start} onclick={reset}><RotateCcw/></Button>
      </div>
    {/snippet}

    <StateMap {diagram} {label} {states} edges={transitions} {model} {snapshot} {send}/>
    {#if nodes.some(n => n.detail) || transitions.some(t => t.blocked)}
      <div class="notes" aria-live="polite">
        {#each nodes as node}
          {#if node.detail}<span aria-hidden="true">{node.detail}</span>{/if}
        {/each}
        {#each transitions as edge}
          {#if edge.blocked}<span aria-hidden="true">{edge.blocked}</span>{/if}
        {/each}
        <div>{blocked.length ? blocked.map(e => e.blocked).join(" ") : active.map(n => n.detail).filter(Boolean).join(" ")}</div>
      </div>
    {/if}

    {#snippet footer()}
      <div class="tools">
        <div class="history" aria-label="History" bind:this={history}>
          {#each trail as entry, i}
            <button type="button" aria-current={cursor === i ? "step" : undefined} class:future={i > cursor}
              onclick={() => rewind(i)}>{entry.event ?? "Start"}</button>
          {/each}
        </div>
        {#if scenarios.length}
          <div class="transport">
            <select aria-label="Scenario" bind:value={choice} onchange={stop}>
              {#each scenarios as item, i}<option value={i}>{item.label}</option>{/each}
            </select>
            <Button size="sm" variant="outline" onclick={toggle}>
              {#if playing}<Pause/>Pause{:else}<Play/>{paused ? "Resume" : "Play"}{/if}
            </Button>
          </div>
        {/if}
      </div>
    {/snippet}
  </Frame>
</div>

<style>
  [data-slot="state-machine"] { border-radius: var(--radius); }
  .top, .history, .tools, .transport { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: var(--text-label); }
  .top { font-weight: 550; flex-wrap: wrap; }
  .top > :first-child { margin-right: auto; }
  .field { color: var(--muted); font-weight: 400; margin-right: 6px; }
  b { color: var(--ink); font-variant-numeric: tabular-nums; }
  .notes { display: grid; color: var(--ink-2); margin-top: 10px; }
  .notes > * { grid-area: 1 / 1; }
  .notes > span { visibility: hidden; }
  .tools { gap: 12px; }
  .history { position: relative; overflow-x: auto; scrollbar-width: none; gap: 2px; flex: 1; }
  .history button { padding: 6px 8px; font-weight: 500; border-radius: 6px; color: var(--ink-2); cursor: pointer; white-space: nowrap; }
  .history button:hover { background: var(--tint); }
  .history [aria-current] { background: var(--blue-bg); color: var(--blue); }
  .history .future { color: var(--muted); }
  .transport :global(button) { width: 90px; }
  select { min-width: 0; max-width: 180px; color: var(--ink-2); cursor: pointer; background: var(--code-bg); }
  @container (max-width: 630px) {
    .tools { flex-direction: column; align-items: stretch; }
    .transport { justify-content: space-between; }
    .history { flex: auto; }
  }
  @media (pointer: coarse) { select { font-size: 16px; } }
  @media (scripting: none), print {
    .top :global(button), [data-slot="state-machine"] :global(.footer) { display: none; }
  }
</style>
