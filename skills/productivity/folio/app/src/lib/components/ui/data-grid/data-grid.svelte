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
  // Let the browser measure the full column once, independently of sorting and paging.
  const samples = $derived(columns.map(c => [...new Set(rows.map(r => text(c, r)))].join("\n")));
  const compare = (a: string | number, b: string | number) => {
    if (typeof a === "number" && typeof b === "number") return a - b;
    const x = String(a).toLowerCase();
    const y = String(b).toLowerCase();
    return x === y ? 0 : x < y ? -1 : 1;
  };

  const result = $derived.by(() => {
    const found = rows.filter(r => !needle || columns.map(c => text(c, r)).join(" ").toLowerCase().includes(needle));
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
  const inspected = $derived(visible.findIndex(r => key(r) === expanded));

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
  <div class="scroll" style:--rows={Math.max(1, Math.min(size, rows.length))}>
    <table aria-label={label}>
      <thead>
        <tr>
          {#each columns as c, j}
            <th scope="col" class:numeric={c.numeric} aria-sort={order === c ? (sort?.descending ? "descending" : "ascending") : "none"}>
              <span class="measure" class:with-toggle={!j && !!detail} aria-hidden="true">{samples[j]}</span>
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
          {@const open = !!detail && i === inspected}
          {@const start = group && (!i || group.value(row) !== group.value(visible[i - 1]))}
          <tr class="record" class:open class:group-start={start}>
            {#each columns as c, j}
              <td class:numeric={c.numeric} class:grouped={c === group}>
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
        {:else}
          <tr><td colspan={columns.length}>No matching rows</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="footer">
    <div class="summary" class:with-detail={!!detail}>
      <span>{visible.length ? first + 1 : 0} to {first + visible.length} of {result.length}</span>
      {#if detail && inspected !== -1}
        <div class="inspection">{@render detail(visible[inspected])}</div>
      {/if}
    </div>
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
  .scroll {
    --row-height: max(40px, 2.75em);
    min-height: calc((var(--rows) + 1) * var(--row-height));
    overflow-x: auto;
  }
  thead { background: var(--code-bg); color: var(--ink-2); }
  th { font-weight: 500; }
  tbody tr + tr td { border-top: 1px solid var(--line); }
  .record:focus-within { background: var(--tint); }
  .record:has(button:focus-visible) { outline: 2px solid var(--blue); outline-offset: -2px; }
  .record button:focus-visible { outline: none; }
  .pagination { gap: 4px; }
  .find, select { background: var(--paper); box-shadow: 0 1px 2px rgb(0 0 0 / .05); }
  table { font-size: var(--text-label); border-collapse: separate; border-spacing: 0; }
  tr { height: var(--row-height); }
  th, td { padding-block: 0; vertical-align: middle; white-space: nowrap; }
  .measure {
    display: block; height: 0; overflow: hidden; visibility: hidden;
    white-space: pre; font: 400 var(--text-label)/1 var(--sans); letter-spacing: normal;
  }
  .with-toggle { padding-left: 18px; font-weight: 550; }
  :is(th, td):not(:first-child) { padding-left: 5px; }
  :is(th, td):not(:last-child) { padding-right: 5px; }
  button { cursor: pointer; gap: 4px; }
  th button { gap: 2px; }
  th.numeric button { flex-direction: row-reverse; }
  .numeric, .numeric button { text-align: end; margin-inline-start: auto; }
  th :global(.hint) { opacity: 0; }
  .group-start:not(:first-child) td { box-shadow: inset 0 1px var(--line); }
  .group-start .grouped { font-weight: 550; }
  .record:not(.group-start, .open) .grouped { color: var(--muted); }
  .record { position: relative; }
  .record button { font-weight: 550; }
  .record button::after { content: ""; position: absolute; inset: 0; }
  @media (hover: hover) and (pointer: fine) {
    th button:hover :global(.hint) { opacity: .8; }
    .record:not(.open):hover { background: var(--tint); }
  }
  .open { background: var(--blue-bg); color: var(--blue); }
  .open :global(svg) { transform: rotate(90deg); }
  .summary { display: grid; gap: 4px; align-content: start; min-width: 0; }
  .with-detail { min-height: calc(1lh + 4px + 2.8 * var(--text-label)); }
  .inspection { font-size: var(--text-label); max-height: 2lh; overflow: auto; overflow-wrap: anywhere; color: var(--ink-2); }
  .footer { border-top: 1px solid var(--line); color: var(--muted); font-size: var(--text-caption); }
  @media (pointer: coarse) {
    input, select { font-size: 16px; }
    input::placeholder { font-size: var(--text-label); }
  }
  @media (scripting: none), print {
    .toolbar, .pagination, button :global(svg) { display: none; }
    button { pointer-events: none; }
    .inspection { max-height: none; }
  }
</style>
