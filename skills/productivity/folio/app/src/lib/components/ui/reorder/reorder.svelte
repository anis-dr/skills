<script lang="ts">
  import type { Snippet } from "svelte";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import { Root, Item } from "./parts";

  let { label, value = $bindable(), item }: {
    label: string;
    value: string[];
    item?: Snippet<[string, number]>;
  } = $props();
  const help = $props.id();
</script>

<span id={help} class="sr-only">Press Space to pick up, arrows to move, Space to drop or Escape to cancel.</span>
<Root aria-label={label} aria-roledescription="sortable list" {value} onValueChange={next => value = next} class="grid gap-1.5">
  {#snippet children(state)}
    {#each state.order as key, index (key)}
      <Item value={key} aria-describedby={help} aria-roledescription="sortable item"
        class="control-focus flex min-h-10 touch-none cursor-grab items-center gap-2 rounded-control border border-edge bg-card px-3 py-2 text-sm font-medium select-none hover:bg-accent aria-selected:border-ring aria-selected:bg-card aria-selected:shadow-overlay">
        <GripVertical size={15} class="text-muted-foreground" aria-hidden="true"/>
        {#if item}{@render item(key, index)}{:else}{key}{/if}
      </Item>
    {/each}
  {/snippet}
</Root>

<style>
  :global([data-slot="reorder-item"][data-dragging]) {
    position: relative;
    z-index: 1;
    cursor: grabbing;
    translate: var(--drag-x, 0) var(--drag-y, 0);
  }
</style>
