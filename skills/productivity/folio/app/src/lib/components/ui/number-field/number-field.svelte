<script lang="ts">
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";
  import MoveHorizontal from "@lucide/svelte/icons/move-horizontal";
  import { Field, FieldLabel } from "@ui-sdk/svelte/field";
  import {
    NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup,
    NumberInputIncrement, NumberInputScrubArea, NumberInputScrubAreaCursor,
  } from "@ui-sdk/svelte/number-input";

  let { value = $bindable(), label, min, max, step = 1, unit = "", onchange }: {
    value: number;
    label: string;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onchange?: (next: number) => void;
  } = $props();

  const precision = $derived(Math.max(...[min, step].map(n => String(n).split(".")[1]?.length ?? 0)));
  const digits = $derived(Math.max(min.toFixed(precision).length, max.toFixed(precision).length));
  const button = "control-focus grid size-7.5 shrink-0 cursor-pointer place-items-center rounded-compact text-ink-2 enabled:hover:bg-accent enabled:hover:text-foreground enabled:active:text-primary data-disabled:cursor-not-allowed data-disabled:opacity-40 motion-safe:transition-colors print:hidden [@media(scripting:none)]:hidden";

  // Keep partial and empty edits local. Publish typed values after the SDK clamps
  // and snaps them, but publish each step while holding a button or dragging.
  let draft = $derived<number | null>(value);
  let reverting = false;
  function update(next: number | null) {
    if (reverting || next === null) {
      draft = value;
      return;
    }
    if (next === value) return;
    value = next;
    onchange?.(next);
  }

  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
    event.preventDefault();
    reverting = event.key === "Escape";
    event.currentTarget.blur();
    reverting = false;
  }
</script>

<Field class="contents">
  <NumberInput
    bind:value={draft}
    {min} {max} {step} smallStep={step} format={{ useGrouping: false }}
    onValueChange={(next, details) => {
      if (reverting) details.cancel();
      else if (details.reason !== "input-change") update(next);
    }}
    onValueCommit={update}
    class="inline-flex max-w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[length:var(--text-label)]"
  >
    <NumberInputScrubArea pixelsPerStep={6} class="font-medium text-ink-2 hover:text-primary data-scrubbing:text-primary motion-safe:transition-colors">
      <FieldLabel class="cursor-ew-resize select-none">{label}</FieldLabel>
      <NumberInputScrubAreaCursor class="-m-2 text-foreground">
        <MoveHorizontal size={16} aria-hidden="true" />
      </NumberInputScrubAreaCursor>
    </NumberInputScrubArea>
    <NumberInputGroup class="inline-flex items-center rounded-control border border-edge bg-card text-foreground shadow-control
      focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 data-scrubbing:border-ring data-scrubbing:ring-2 data-scrubbing:ring-ring/20
      print:border-transparent print:bg-transparent print:shadow-none [@media(scripting:none)]:border-transparent [@media(scripting:none)]:bg-transparent [@media(scripting:none)]:shadow-none">
      <NumberInputDecrement class={button} aria-label={"Decrease " + label}><Minus size={14} aria-hidden="true" /></NumberInputDecrement>
      <NumberInputControl
        role="spinbutton" aria-valuemin={min} aria-valuemax={max} aria-valuenow={draft ?? value}
        aria-valuetext={unit ? (draft ?? value) + " " + unit : undefined}
        class="min-w-[3ch] [@media(scripting:none)]:pointer-events-none text-center text-[length:var(--text-small)] font-medium tabular-nums outline-none"
        style={`width: ${digits + 1}ch`}
        onkeydown={keydown}
      />
      {#if unit}<span class="ms-0.5 me-1.5 text-muted-foreground">{unit}</span>{/if}
      <NumberInputIncrement class={button} aria-label={"Increase " + label}><Plus size={14} aria-hidden="true" /></NumberInputIncrement>
    </NumberInputGroup>
  </NumberInput>
</Field>
