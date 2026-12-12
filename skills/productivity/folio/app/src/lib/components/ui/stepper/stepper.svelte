<script lang="ts">
  let { steps, value = $bindable(0), label = "Steps", onchange }: {
    steps: readonly string[]; value?: number; label?: string; onchange?: (step: number) => void;
  } = $props();
</script>

<div data-slot="stepper" role="group" aria-label={label}>
  {#each steps as step, index}
    <button type="button" aria-current={value === index ? "step" : undefined} class:past={value > index}
      onclick={() => { value = index; onchange?.(index); }}>
      <span>{index + 1}</span>{step}
    </button>
  {/each}
</div>

<style>
  [data-slot="stepper"] { display: flex; flex-wrap: wrap; gap: 4px 8px; }
  button {
    display: flex; align-items: center; gap: 7px; text-align: left; border-radius: 7px;
    font: 500 var(--text-label)/1.3 var(--sans); color: var(--muted); padding: 6px 8px; cursor: pointer;
  }
  span {
    display: grid; width: 20px; height: 20px; place-content: center; flex-shrink: 0;
    border-radius: 50%; border: 1px solid var(--line); font-size: var(--text-caption); font-variant-numeric: tabular-nums;
  }
  button:hover { background: var(--tint); color: var(--ink); }
  .past span { color: var(--blue); border-color: var(--blue); }
  button[aria-current] { color: var(--blue); background: var(--blue-bg); }
  button[aria-current] span { color: var(--on-accent); background: var(--blue); border-color: transparent; }
  @media (prefers-reduced-motion: no-preference) { button, span { transition: background-color var(--dur-short), color var(--dur-short); } }
  @media (scripting: none), print { button:not([aria-current]) { display: none; } }
</style>
