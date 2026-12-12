<script lang="ts" generics="Row">
  import type { Snippet } from "svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";

  let { rows, columns, key, detail, label, expanded = $bindable(null) }: {
    rows: readonly Row[];
    columns: readonly { label: string; value: (row: Row) => string | number; numeric?: boolean }[];
    key: (row: Row) => string;
    detail: Snippet<[Row]>;
    label: string;
    expanded?: string | null;
  } = $props();
</script>

<div data-slot="expandable-table">
  <table aria-label={label}>
    <thead>
      <tr>
        {#each columns as column}<th scope="col" class:numeric={column.numeric}>{column.label}</th>{/each}
      </tr>
    </thead>
    <tbody>
      {#each rows as row (key(row))}
        {@const id = key(row)}
        {@const open = expanded === id}
        <tr class="summary" class:open>
          {#each columns as column, i}
            <td class:numeric={column.numeric}>
              {#if !i}
                <button type="button" aria-expanded={open} onclick={() => expanded = open ? null : id}>
                  <ChevronRight size={14}/>{column.value(row)}
                </button>
              {:else}
                {column.value(row)}
              {/if}
            </td>
          {/each}
        </tr>
        <tr class="detail" class:closed={!open}>
          <td colspan={columns.length}>{@render detail(row)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  [data-slot="expandable-table"] { overflow-x: auto; border-radius: inherit; }
  table { font-size: var(--text-label); }
  .summary { position: relative; }
  .numeric { text-align: right; font-variant-numeric: tabular-nums; }
  th, td { vertical-align: middle; padding-block: 10px; white-space: nowrap; }
  :is(th, td):not(:first-child) { padding-left: 6px; }
  :is(th, td):not(:last-child) { padding-right: 6px; }
  .summary:hover { background: var(--tint); }
  .open { background: var(--blue-bg); color: var(--blue); }
  button { display: flex; align-items: center; gap: 6px; font-weight: 550; cursor: pointer; }
  button::after { content: ""; position: absolute; inset: 0; }
  .open :global(svg) { transform: rotate(90deg); }
  .closed { display: none; }
  .detail td { white-space: normal; background: var(--code-bg); color: var(--ink-2); overflow-wrap: anywhere; }
  .summary:nth-last-child(2):not(.open) td { border-bottom: none; }
  @media (prefers-reduced-motion: no-preference) { button :global(svg) { transition: transform var(--dur-short) var(--ease-out); } }
  @media (scripting: none), print {
    .detail.closed { display: table-row; }
    button :global(svg) { display: none; }
  }
</style>
