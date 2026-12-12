<script lang="ts" generics="Row">
  import type { Snippet } from "svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import ArrowDown from "@lucide/svelte/icons/arrow-down";
  import Search from "@lucide/svelte/icons/search";
  import { Button } from "../button";

  type Column = {
    id: string; label: string; value: (row: Row) => string | number; numeric?: boolean;
    format?: (row: Row) => string; group?: boolean;
  };
  type Sort = { column: string; descending?: boolean };
  let { rows, columns, label, key, detail, pageSize = 10, query = $bindable(""), groupBy = $bindable(""),
    sort = $bindable(), expanded = $bindable(null) }: {
    rows: readonly Row[]; columns: readonly Column[]; label: string; key: (row: Row) => string;
    detail?: Snippet<[Row]>; pageSize?: number; query?: string; groupBy?: string; sort?: Sort; expanded?: string | null;
  } = $props();

  let page = $state(0);
  const groupable = $derived(columns.filter(c => c.group));
  const group = $derived(groupable.find(c => c.id === groupBy));
  const order = $derived(columns.find(c => c.id === sort?.column));
  const needle = $derived(query.trim().toLowerCase());
  const text = (col: Column, row: Row) => col.format?.(row) ?? String(col.value(row));
  const compare = (a: string | number, b: string | number) => {
    if (typeof a === "number" && typeof b === "number") return a - b;
    const x = String(a).toLowerCase();
    const y = String(b).toLowerCase();
    return x === y ? 0 : x < y ? -1 : 1;
  };

  const result = $derived.by(() => {
    const found = rows.filter(r => !needle || columns.some(c => text(c, r).toLowerCase().includes(needle)));
    if (order || group) {
      found.sort((a, b) => {
        if (group) {
          const d = compare(group.value(a), group.value(b));
          if (d) return group === order && sort?.descending ? -d : d;
        }
        return order ? compare(order.value(a), order.value(b)) * (sort?.descending ? -1 : 1) : 0;
      });
    }
    return found;
  });
  const size = $derived(Math.max(1, Math.floor(pageSize)));
  const last = $derived(Math.max(0, Math.ceil(result.length / size) - 1));
  const current = $derived(Math.min(page, last));
  const first = $derived(current * size);
  const visible = $derived(result.slice(first, first + size));

  function toggleSort(col: Column) {
    page = 0;
    sort = { column: col.id, descending: sort?.column === col.id ? !sort.descending : false };
  }
</script>

<div data-slot="data-grid">
  <div class="toolbar">
    <label class="find">
      <Search size={15}/>
      <input type="search" placeholder="Filter rows" aria-label={"Filter " + label} value={query}
        oninput={event => { query = event.currentTarget.value; page = 0; }}/>
    </label>
    {#if groupable.length}
      <select aria-label="Group rows" value={groupBy} onchange={event => { groupBy = event.currentTarget.value; page = 0; }}>
        <option value="">No grouping</option>
        {#each groupable as c}<option value={c.id}>By {c.label.toLowerCase()}</option>{/each}
      </select>
    {/if}
  </div>
  <div class="scroll">
    <table aria-label={label}>
      <thead>
        <tr>
          {#each columns as c}
            <th scope="col" class:numeric={c.numeric} aria-sort={order === c ? (sort?.descending ? "descending" : "ascending") : "none"}>
              <button type="button" onclick={() => toggleSort(c)}>
                {c.label}
                {#if order === c}
                  {#if sort?.descending}<ArrowDown size={13}/>{:else}<ArrowUp size={13}/>{/if}
                {:else}
                  <ArrowUp class="hint" size={13}/>
                {/if}
              </button>
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each visible as row, i (key(row))}
          {@const id = key(row)}
          {@const open = !!detail && expanded === id}
          {#if group && (!i || group.value(row) !== group.value(visible[i - 1]))}
            <tr class="group"><th scope="rowgroup" colspan={columns.length}>{text(group, row)}</th></tr>
          {/if}
          <tr class="record" class:open>
            {#each columns as c, j}
              <td class:numeric={c.numeric}>
                {#if !j && detail}
                  <button type="button" aria-expanded={open} onclick={() => expanded = open ? null : id}>
                    <ChevronRight size={14}/>{text(c, row)}
                  </button>
                {:else}
                  {text(c, row)}
                {/if}
              </td>
            {/each}
          </tr>
          {#if open && detail}
            <tr class="inspection"><td colspan={columns.length}>{@render detail(row)}</td></tr>
          {/if}
        {:else}
          <tr><td colspan={columns.length}>No matching rows</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="footer">
    <span>{visible.length ? first + 1 : 0} to {first + visible.length} of {result.length}</span>
    <div class="pagination">
      <Button size="icon-sm" variant="outline" aria-label="Previous page" disabled={current === 0} onclick={() => page = current - 1}><ChevronLeft/></Button>
      <Button size="icon-sm" variant="outline" aria-label="Next page" disabled={current === last} onclick={() => page = current + 1}><ChevronRight/></Button>
    </div>
  </div>
</div>

<style>
  [data-slot="data-grid"] { overflow: hidden; border-radius: inherit; font: 400 var(--text-label)/1.4 var(--sans); font-variant-numeric: tabular-nums; }
  .toolbar, .find, .footer, .pagination, button { display: flex; align-items: center; gap: 6px; }
  .toolbar, .footer { padding: 12px var(--panel-inset); justify-content: space-between; gap: 10px; }
  .toolbar { flex-wrap: wrap; border-bottom: 1px solid var(--line); }
  .find, select { height: 32px; border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent); border-radius: 8px; padding-inline: 9px; color: var(--ink-2); }
  .find { flex: 1; min-width: 110px; max-width: 260px; }
  input { flex: 1; min-width: 0; outline: none; }
  .find:focus-within { border-color: var(--blue); box-shadow: 0 0 0 3px var(--blue-bg); }
  select { cursor: pointer; background: var(--paper); max-width: 100%; }
  .scroll { overflow-x: auto; }
  table { font-size: var(--text-label); }
  th, td { padding-block: 10px; vertical-align: middle; white-space: nowrap; }
  :is(th, td):not(:first-child) { padding-left: 5px; }
  :is(th, td):not(:last-child) { padding-right: 5px; }
  button { cursor: pointer; gap: 4px; }
  th button { gap: 2px; }
  .numeric, .numeric button { text-align: end; margin-inline-start: auto; }
  th :global(.hint) { opacity: .2; }
  th button:hover :global(.hint) { opacity: .8; }
  .group th { background: var(--code-bg); font-size: var(--text-caption); }
  .record { position: relative; }
  .record button { font-weight: 550; }
  .record button::after { content: ""; position: absolute; inset: 0; }
  .record:hover { background: var(--tint); }
  .open { background: var(--blue-bg); color: var(--blue); }
  .open :global(svg) { transform: rotate(90deg); }
  .inspection td { white-space: normal; overflow-wrap: anywhere; background: var(--code-bg); color: var(--ink-2); }
  .footer { border-top: 1px solid var(--line); color: var(--muted); font-size: var(--text-caption); }
  @media (scripting: none), print {
    .toolbar, .pagination, button :global(svg) { display: none; }
    button { pointer-events: none; }
  }
</style>
