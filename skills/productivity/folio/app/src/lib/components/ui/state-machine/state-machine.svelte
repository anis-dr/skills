<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Undo2 from "@lucide/svelte/icons/undo-2";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import { Button } from "../button";
  import { Frame } from "../frame";

  type State = { id: string; label: string; detail?: string };
  type Transition = { from: string; to: string; event: string };

  let { states, transitions, initial, value = $bindable(), label = "State", ontransition }: {
    states: readonly State[]; transitions: readonly Transition[]; initial: string;
    value?: string; label?: string; ontransition?: (transition: Transition) => void;
  } = $props();

  let past = $state<Transition[]>([]);
  const state = $derived(value ?? initial);
  const enabled = $derived(transitions.filter(t => t.from === state));
  const name = (id: string) => states.find(s => s.id === id)?.label ?? id;
  function send(t: Transition) {
    if (t.from !== state) return;
    past = [...past.slice(-49), t];
    value = t.to;
    ontransition?.(t);
  }
  function back() {
    const t = past.pop();
    if (t) value = t.from;
  }
  function reset() {
    past = [];
    value = initial;
  }
</script>

<div data-slot="state-machine">
  <Frame {label}>
    {#snippet header()}
      <div class="top">
        <span>{label}</span>
        <Button size="icon-sm" variant="ghost" aria-label="Undo event" title="Undo event" disabled={!past.length} onclick={back}><Undo2/></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Reset state" title="Reset state" disabled={!past.length && state === initial} onclick={reset}><RotateCcw/></Button>
      </div>
    {/snippet}
    <div class="states">
      {#each states as s (s.id)}
        <div class="state" class:active={s.id === state}>
          <strong>{s.label}</strong>
          {#if s.detail}<span>{s.detail}</span>{/if}
        </div>
      {/each}
    </div>
    <div class="events">
      {#each enabled as t}
        <button type="button" onclick={() => send(t)}><span>{t.event}</span><ArrowRight size={15}/>{name(t.to)}</button>
      {:else}
        <span>Final state</span>
      {/each}
    </div>
    {#snippet footer()}
      <div class="history">
        {#if past.length}
          {#if past.length > 3}<span>…</span>{/if}
          {name(past.slice(-3)[0].from)}
          {#each past.slice(-3) as t}
            <span class="hop" title={t.event}><ArrowRight size={13}/>{name(t.to)}</span>
          {/each}
        {:else}
          Started in {name(state)}
        {/if}
      </div>
      <div class="map">
        {#each transitions as t}
          <div>{name(t.from)} · {t.event} → {name(t.to)}</div>
        {/each}
      </div>
    {/snippet}
  </Frame>
</div>

<style>
  [data-slot="state-machine"] { border-radius: var(--radius); }
  .top, .events, .history, .hop, button { display: flex; align-items: center; gap: 8px; }
  .top { font-weight: 550; font-size: var(--text-label); gap: 4px; }
  .top span { margin-right: auto; }
  .states { display: grid; }
  .state { grid-area: 1 / 1; visibility: hidden; color: var(--muted); }
  .active { visibility: visible; }
  strong { display: block; font-size: var(--text-h2-narrow); letter-spacing: var(--tracking-title); line-height: 1.2; margin-bottom: 6px; color: var(--ink); }
  .events { margin-top: 18px; flex-wrap: wrap; min-height: 34px; font-size: var(--text-label); color: var(--muted); }
  button {
    cursor: pointer; padding: 7px 10px; border-radius: 8px; border: 1px solid var(--line);
    color: var(--ink-2); box-shadow: 0 1px 2px rgb(0 0 0 / .04);
  }
  button span { color: var(--blue); font-weight: 550; }
  button :global(svg) { color: var(--muted); }
  button:hover { background: var(--blue-bg); border-color: var(--blue-bg); }
  .history { flex-wrap: wrap; font-size: var(--text-label); color: var(--muted); min-height: 20px; }
  .hop:last-child { color: var(--ink); }
  .map { display: none; }
  @media (prefers-reduced-motion: no-preference) {
    .active { animation: arrive var(--dur-medium) var(--ease-out); }
    @keyframes arrive { from { transform: translateX(5px); opacity: .55; } }
  }
  @media (scripting: none), print {
    .events, .history, .top :global(button) { display: none; }
    .map { display: grid; gap: 6px; font-size: var(--text-label); }
  }
</style>
