<script lang="ts">
  import { onMount, type Snippet } from "svelte";

  let { steps, illustration, active = $bindable(0), label }: {
    steps: readonly { title: string; text: string }[];
    illustration: Snippet<[number]>;
    active?: number;
    label: string;
  } = $props();

  let root: HTMLDivElement;
  let stage: HTMLDivElement;
  let copy: HTMLDivElement;
  let height = $state(0);

  onMount(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const stacked = root.clientWidth <= 580;
      const line = stacked ? (innerHeight + Math.min(stage.offsetHeight, innerHeight * .5)) / 2 : innerHeight * .5;
      const rows = Array.from(copy.children);
      const index = rows.findIndex(row => row.getBoundingClientRect().bottom > line);
      active = index === -1 ? Math.max(0, rows.length - 1) : index;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    resize.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  });
</script>

<div data-slot="scroll-story" bind:this={root} role="group" aria-label={label}>
  <div class="spread" style:--stage={height + "px"}>
    <div class="stage" bind:this={stage} bind:clientHeight={height}>
      {#each steps as step, index}
        <div class="frame" style:order={index * 2} class:current={index === active} aria-hidden={index !== active}>
          {@render illustration(index)}
        </div>
      {/each}
    </div>
    <div class="copy" bind:this={copy}>
      {#each steps as step, index}
        <div class="passage" style:order={index * 2 + 1} aria-current={index === active ? "step" : undefined}>
          <div class="words"><strong>{step.title}</strong>{step.text}</div>
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  [data-slot="scroll-story"] { container-type: inline-size; }
  .spread { --passage: clamp(154px, 34svh, 300px); display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 5cqw; align-items: start; }
  .stage { display: grid; position: sticky; top: max(8px, (100svh - var(--stage)) / 2); z-index: 1; }
  .frame { grid-area: 1 / 1; min-width: 0; opacity: 0; visibility: hidden; }
  .current { visibility: visible; opacity: 1; }
  .frame > :global(img), .frame > :global(svg) { display: block; width: 100%; height: auto; }
  .copy { padding-block: max(0px, (var(--stage) - var(--passage)) / 2); }
  .passage { display: grid; align-items: center; min-height: var(--passage); padding: 20px 0; }
  .words { padding-left: 16px; border-left: 2px solid var(--line); color: var(--muted); font-size: var(--text-dense); line-height: 1.55; }
  .passage[aria-current] .words { border-color: var(--blue); color: var(--ink-2); }
  strong { display: block; color: var(--ink); font-size: var(--text-body); line-height: 1.4; margin-bottom: 6px; }
  @container (max-width: 580px) {
    .spread { display: block; }
    .copy { padding-block: 0; }
    .stage { top: 0; background: var(--bg); padding-block: 10px; }
    .passage { min-height: clamp(140px, 29svh, 220px); }
  }
  @media (prefers-reduced-motion: no-preference) {
    .frame { transition: opacity var(--dur-medium) var(--ease-out), visibility var(--dur-medium); }
    .words { transition: color var(--dur-short), border-color var(--dur-short); }
  }
  @media (scripting: none), print {
    .spread { display: grid; grid-template-columns: 1fr; gap: 8px; }
    .stage, .copy { display: contents; }
    .frame { grid-column: 1; grid-row: auto; opacity: 1; visibility: visible; }
    .passage { padding: 0 0 20px; min-height: 0; }
    .words { color: var(--ink-2); }
  }
</style>
