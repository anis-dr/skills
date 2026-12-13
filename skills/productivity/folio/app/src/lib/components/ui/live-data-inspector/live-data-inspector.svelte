<script lang="ts">
  type Row = { id: string; label: string; value: string | number | boolean | null };

  let { rows, previous, label, reserve = 1, empty = "No records" }: {
    rows: readonly Row[];
    previous?: readonly Row[];
    label?: string;
    reserve?: number;
    empty?: string;
  } = $props();

  // Compare the two supplied snapshots, so going backwards gives the same diff every time.
  const before = $derived(new Map(previous?.map(row => [row.id, row])));
  const after = $derived(new Set(rows.map(row => row.id)));
  const removed = $derived(previous?.filter(row => !after.has(row.id)) ?? []);
  const show = (v: Row["value"]) => v === "" ? '""' : String(v);
</script>

<div data-slot="live-data-inspector" role="group" aria-label={label ?? "Records"}>
  {#if label}<div class="label">{label}</div>{/if}
  <div class="records" style:--reserve={reserve}>
    {#each rows as row (row.id)}
      {@const old = before.get(row.id)}
      {@const changed = old && old.value !== row.value}
      {@const added = previous && !old}
      <div class="row" class:added class:changed>
        <span>{row.label}</span>
        <div>
          {#if added}<small>Added</small>{/if}
          {#if changed}<s>{show(old.value)}</s>{/if}
          <b>{show(row.value)}</b>
        </div>
      </div>
    {/each}
    {#each removed as row (row.id)}
      <div class="row removed">
        <span>{row.label}</span>
        <div><s>{show(row.value)}</s><small>Removed</small></div>
      </div>
    {/each}
    {#if !rows.length && !removed.length}<div class="row empty">{empty}</div>{/if}
  </div>
</div>

<style>
  [data-slot="live-data-inspector"] {
    font: 400 var(--text-label)/1.4 var(--sans); color: var(--ink-2); min-width: 0;
    --row-height: 2.5rem; font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
  }
  .label { font-weight: 550; color: var(--ink); margin-bottom: 6px; }
  .records { min-height: calc(var(--reserve) * var(--row-height)); }
  .row {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 10px; align-items: center;
    min-height: var(--row-height); padding: 7px 0; border-top: 1px solid var(--line);
  }
  .row:first-child:last-child { border-top: none; }
  .row > div { display: flex; align-items: baseline; justify-content: end; flex-wrap: wrap; gap: 2px 9px; text-align: right; }
  b { color: var(--ink); font-weight: 550; }
  .added b { color: var(--green); }
  .changed b { color: var(--blue); }
  .removed small { color: var(--red); }
  s, small { font-size: var(--text-caption); color: var(--muted); }
  .empty { display: flex; color: var(--muted); }
</style>
