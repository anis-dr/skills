<script lang="ts">
  import { Waterfall, WaterfallRow, WaterfallRowHeader, WaterfallBar, WaterfallIndicator,
    WaterfallCell, visibleWaterfallRows, type WaterfallData } from "@ui-sdk/svelte/waterfall";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";

  let { label, items, value = $bindable(null), expanded = $bindable([]) }: {
    label: string;
    items: WaterfallData;
    value?: string | null;
    expanded?: string[];
  } = $props();

  const rows = $derived(visibleWaterfallRows(items, expanded));
</script>

{#if items.length}
  <Waterfall aria-label={label} {items} bind:value bind:expanded class="grid gap-0.5 text-sm tabular-nums">
    {#each rows as { item } (item.value)}
      <WaterfallRow value={item.value} class="control-focus grid min-h-10 cursor-pointer grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(5em,auto)] items-center gap-2 rounded-compact px-1 transition-colors hover:bg-accent data-selected:bg-segment-track">
        <WaterfallRowHeader class="control-focus flex min-w-0 items-center gap-1 ps-[min(40%,calc((var(--waterfall-level)-1)*0.875rem))]">
          {#if item.children?.length}
            <WaterfallIndicator class="shrink-0 text-muted-foreground data-expanded:rotate-90 motion-safe:transition-transform">
              <ChevronRight size={14} aria-hidden="true"/>
            </WaterfallIndicator>
          {/if}
          <span class="wrap-anywhere">{item.label}</span>
        </WaterfallRowHeader>
        <WaterfallBar class="control-focus relative h-2 rounded-sm bg-track before:absolute before:inset-y-0 before:start-(--waterfall-start) before:w-(--waterfall-size) before:rounded-sm before:bg-primary"/>
        <WaterfallCell class="control-focus text-end text-xs text-ink-2">{item.duration} ms</WaterfallCell>
      </WaterfallRow>
    {/each}
  </Waterfall>
{:else}
  <span class="text-sm text-muted-foreground">No recorded spans</span>
{/if}
