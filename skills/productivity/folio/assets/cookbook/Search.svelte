<script lang="ts">
  import { Frame } from "$ui/frame";
  import { Stepper } from "$ui/stepper";

  const numbers = [3, 7, 12, 18, 21, 32, 42, 50, 58, 60, 75];
  const target = 42;
  const steps = [
    { left: 0, right: 10, text: "32 is below 42. Every number to its left is smaller still, so we can drop the first six." },
    { left: 6, right: 10, text: "58 is too high. That leaves two candidates, 42 and 50." },
    { left: 6, right: 7, text: "With two candidates left, we check the lower index. It holds 42." },
  ];
  let step = $state(0);
  const current = $derived(steps[step]);
  const middle = (left: number, right: number) => Math.floor((left + right) / 2);
  const midpoint = $derived(middle(current.left, current.right));
  const probe = $derived(numbers[midpoint]);
  const found = $derived(probe === target);
  const first = $derived(found ? midpoint : probe < target ? midpoint + 1 : current.left);
  const last = $derived(found ? midpoint : probe > target ? midpoint - 1 : current.right);
</script>

<Frame label="Binary search">
  <div class="result" class:found aria-live="polite">
    <strong>{probe} {found ? "=" : probe < target ? "<" : ">"} {target}</strong>
    <span>{found ? "Order found" : (last - first + 1) + " left"}</span>
  </div>
  <div class="array" class:found style:--count={numbers.length}>
    {#each numbers as number, index}
      <span class:cut={index < current.left || index > current.right}
        class:out={index < first || index > last} class:probe={index === midpoint}>{number}</span>
    {/each}
    <div class="bracket" style:left={100 * first / numbers.length + "%"}
      style:width={100 * (last - first + 1) / numbers.length + "%"}></div>
    <div class="marker" style:left={100 * (midpoint + .5) / numbers.length + "%"}></div>
  </div>
  <div class="explanation">
    {#each steps as item, i}<span aria-hidden={step !== i}>{item.text}</span>{/each}
  </div>
  {#snippet footer()}
    <div class="probes"><Stepper label="Search probes" steps={steps.map(s => "Try " + numbers[middle(s.left, s.right)])} bind:value={step}/></div>
    <div class="answer">The next two checks find 58, then 42. Three checks in all.</div>
  {/snippet}
</Frame>

<style>
  .result { display: flex; justify-content: space-between; align-items: baseline; color: var(--ink-2); font: 500 var(--text-label)/1.4 var(--mono); }
  .result strong { color: var(--blue); font-size: var(--text-body); }
  .result.found strong { color: var(--green); }
  .array { display: grid; grid-template-columns: repeat(var(--count), minmax(0, 1fr)); padding-inline: 0; margin: 18px 0 32px; position: relative; }
  .array span {
    margin: 0 clamp(1px, .35cqw, 3px); height: clamp(36px, 8cqw, 58px); display: grid; place-items: center;
    background: var(--grey-bg); border-radius: 6px; color: var(--ink); font: 550 clamp(11px, 3cqw, var(--text-lead))/1 var(--mono);
    font-variant-numeric: tabular-nums;
  }
  .array .out { color: var(--muted); background-color: var(--code-bg); text-decoration: line-through; }
  .array .cut { background: transparent; text-decoration: none; }
  .array .probe { background: var(--blue); color: var(--on-accent); text-decoration: none; }
  .array.found .probe { background: var(--green); }
  .found .bracket { border-color: var(--green); }
  .bracket { position: absolute; bottom: -12px; height: 7px; border: 1.5px solid var(--blue); border-top: 0; border-radius: 0 0 4px 4px; }
  .marker { position: absolute; top: -14px; translate: -50% 0; border: 6px solid transparent; border-top-color: var(--blue); }
  .found .marker { border-top-color: var(--green); }
  .explanation { display: grid; color: var(--ink-2); text-wrap: pretty; }
  .explanation span { grid-area: 1 / 1; }
  .explanation [aria-hidden="true"] { visibility: hidden; }
  @container (max-width: 410px) {
    .probes :global([data-slot="stepper"]) { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; }
    .probes :global(button) { justify-content: center; padding-inline: 2px; gap: 4px; font-size: var(--text-caption); }
  }
  .answer { display: none; }
  @media (scripting: none), print {
    .probes { display: none; }
    .answer { display: block; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .array span { transition: color var(--dur-short), background-color var(--dur-short); }
    .marker { transition: left var(--dur-short) var(--ease-out); }
    .bracket { transition: left var(--dur-medium) var(--ease-out) 90ms, width var(--dur-medium) var(--ease-out) 90ms; }
  }
</style>
