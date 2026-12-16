<script lang="ts" module>
  export type TreeNode = { value: string; label: string; children?: readonly TreeNode[] };
</script>

<script lang="ts">
  import { Tree, TreeItem, TreeGroup, TreeItemLabel, TreeItemIndicator } from "@ui-sdk/svelte/tree";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Dot from "@lucide/svelte/icons/dot";

  let { label, items, value = $bindable(null), expanded = $bindable([]) }: {
    label: string;
    items: readonly TreeNode[];
    value?: string | null;
    expanded?: string[];
  } = $props();
</script>

{#snippet branch(nodes: readonly TreeNode[])}
  {#each nodes as node (node.value)}
    <TreeItem value={node.value} label={node.label} branch={!!node.children?.length}
      class="group/node min-w-0 outline-none">
      <TreeItemLabel class="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-compact px-2 text-sm wrap-anywhere transition-colors hover:bg-accent data-selected:bg-segment-track data-selected:font-medium group-focus-visible/node:ring-2 group-focus-visible/node:ring-ring">
        {#if node.children?.length}
          <TreeItemIndicator class="shrink-0 text-muted-foreground data-expanded:rotate-90 motion-safe:transition-transform">
            <ChevronRight size={15} aria-hidden="true"/>
          </TreeItemIndicator>
        {:else}
          <Dot size={15} class="shrink-0 text-muted-foreground" aria-hidden="true"/>
        {/if}
        {node.label}
      </TreeItemLabel>
      {#if node.children?.length}
        <TreeGroup class="ms-[15px] border-s border-line ps-1">{@render branch(node.children)}</TreeGroup>
      {/if}
    </TreeItem>
  {/each}
{/snippet}

{#if items.length}
  <Tree aria-label={label} bind:value bind:expanded>{@render branch(items)}</Tree>
{:else}
  <span class="text-sm text-muted-foreground">No items</span>
{/if}
