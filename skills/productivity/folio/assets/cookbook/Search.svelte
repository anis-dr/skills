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
</script>

<Frame label="Binary search">
  <div class="array">
    {#each numbers as number, index}
      <span class:cut={index < current.left || index > current.right}
        class:probe={index === midpoint} class:found={index === midpoint && number === target}>{number}</span>
    {/each}
    <div class="bracket" style:left={100 * current.left / numbers.length + "%"}
      style:width={100 * (current.right - current.left + 1) / numbers.length + "%"}></div>
    <div class="marker" style:left={100 * (midpoint + .5) / numbers.length + "%"}></div>
  </div>
  <div class="explanation">{current.text}</div>
  {#snippet footer()}
    <div class="probes"><Stepper label="Search probes" steps={steps.map(s => "Try " + numbers[middle(s.left, s.right)])} bind:value={step}/></div>
    <div class="answer">The next two checks find 58, then 42. Three checks in all.</div>
  {/snippet}
</Frame>

<style>
  .array { display: flex; padding-inline: 0; margin: 18px 0 32px; position: relative; }
  .array span {
    flex: 1; margin: 0 clamp(1px, .35cqw, 3px); height: clamp(36px, 8cqw, 58px); display: grid; place-items: center;
    background: var(--grey-bg); border-radius: 6px; color: var(--ink); font-size: clamp(var(--text-caption), 3cqw, var(--text-lead));
    font-variant-numeric: tabular-nums; font-weight: 550;
  }
  .array .cut { color: var(--muted); background: transparent; }
  .array .probe { background: var(--blue); color: var(--on-accent); }
  .array .found { background: var(--green); }
  .bracket { position: absolute; bottom: -12px; height: 7px; border: 1.5px solid var(--blue); border-top: 0; border-radius: 0 0 4px 4px; }
  .marker { position: absolute; top: -14px; translate: -50% 0; border: 6px solid transparent; border-top-color: var(--ink); }
  .explanation { min-height: 2.9em; color: var(--ink-2); text-wrap: pretty; }
  @container (max-width: 490px) { .explanation { min-height: 4.35em; } }
  .answer { display: none; }
  @media (scripting: none), print {
    .probes { display: none; }
    .answer { display: block; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .array span { transition: color var(--dur-short), background-color var(--dur-short); }
    .marker, .bracket { transition: left var(--dur-medium) var(--ease-out), width var(--dur-medium) var(--ease-out); }
  }
</style>
