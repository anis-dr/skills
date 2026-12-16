<script lang="ts" generics="T extends string">
  import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/svelte/segmented-control";

  let { options, value = $bindable(), label, onchange }: {
    options: readonly { value: T; label: string; disabled?: boolean }[];
    value?: T;
    label: string;
    onchange?: (value: T) => void;
  } = $props();

  const selected = $derived(value ?? options.find(option => !option.disabled)?.value ?? null);
  function choose(next: T | null) {
    if (next === null || next === selected) return;
    value = next;
    onchange?.(next);
  }
</script>

<SegmentedControl
  aria-label={label}
  bind:value={() => selected, choose}
  class="group/segments relative isolate inline-grid w-fit min-w-[min(8rem,100%)] max-w-full auto-cols-fr grid-flow-col items-stretch rounded-[10px] bg-segment-track p-0.5 text-muted-foreground"
>
  {#each options as option (option.value)}
    <SegmentedControlItem
      value={option.value}
      disabled={option.disabled}
      class="control-focus inline-flex min-h-7 min-w-0 cursor-pointer items-center justify-center rounded-control px-2 py-1 text-center text-[length:var(--text-label)] leading-tight font-medium text-balance wrap-anywhere tabular-nums select-none sm:px-3
        @max-[370px]:px-1 @max-[300px]:text-xs
        enabled:hover:text-foreground data-checked:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45 motion-safe:transition-colors
        group-not-has-data-visible/segments:data-checked:bg-segment-thumb group-not-has-data-visible/segments:data-checked:shadow-segment"
    >{option.label}</SegmentedControlItem>
  {/each}
  <SegmentedControlIndicator
    class="pointer-events-none absolute -z-10 hidden rounded-control bg-segment-thumb shadow-segment data-visible:block
      top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width)
      motion-safe:transition-[left,top,width,height] motion-safe:duration-200 data-[activation-direction=none]:transition-none"
  />
</SegmentedControl>
