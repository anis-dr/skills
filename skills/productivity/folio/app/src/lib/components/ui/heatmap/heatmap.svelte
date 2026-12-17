<script lang="ts">
  import "../plot.css";

  let { rows, columns, values, active = $bindable([0, 0]), label, unit = "", color = "var(--blue)", interval = 1 }: {
    rows: readonly string[]; columns: readonly string[]; values: readonly (readonly number[])[];
    active?: [number, number]; label: string; unit?: string; color?: string; interval?: number;
  } = $props();

  const min = $derived(values.reduce((v, row) => row.reduce((m, n) => Math.min(m, n), v), Infinity));
  const max = $derived(values.reduce((v, row) => row.reduce((m, n) => Math.max(m, n), v), -Infinity));
  const shade = (v: number) => 8 + (v - min) / (max - min || 1) * 92 + "%";
  const valid = $derived(values.length === rows.length && values.every(row =>
    row.length === columns.length && row.every(Number.isFinite)));
  const readout = (r: number, c: number) => rows[r] + ", " + columns[c] + " · " + values[r][c] + " " + unit;
</script>

<div data-slot="heatmap" class="folio-plot" style:--tone={color}>
  {#if !valid}
    <span>Each row and column needs a finite value at every intersection.</span>
  {:else if rows.length && columns.length}
    <div class="header">
      <strong>{label}</strong><span>{values[active[0]]?.[active[1]] !== undefined ? readout(...active) : "Select a cell"}</span>
    </div>
    <div class="scroll">
      <div class="matrix" style:grid-template-columns={"max-content repeat(" + columns.length + ", minmax(15px, 1fr))"}>
        <span></span>
        {#each columns as column, i}
          <span class="col" class:lit={i === active[1]}>
            {i === active[1] || (i % interval === 0 && Math.abs(i - active[1]) >= interval) ? column : ""}
          </span>
        {/each}
        {#each rows as row, r}
          <span class="row" class:lit={r === active[0]}>{row}</span>
          {#each columns as _, c}
            <button type="button" aria-label={readout(r, c)} aria-pressed={active[0] === r && active[1] === c}
              style:--shade={shade(values[r][c])} onclick={() => active = [r, c]}
              onpointerenter={event => { if (event.pointerType === "mouse") active = [r, c]; }}></button>
          {/each}
        {/each}
      </div>
    </div>
    <div class="scale"><span>{min}</span><i></i><span>{max} {unit}</span></div>
  {:else}
    <span>No samples</span>
  {/if}
</div>

<style>
  [data-slot="heatmap"] { font: 400 var(--text-label)/1.4 var(--sans); color: var(--ink); font-variant-numeric: tabular-nums; }
  .header, .scale { display: flex; gap: 6px 10px; align-items: baseline; flex-wrap: wrap; justify-content: space-between; }
  strong { font-size: var(--text-small); }
  .scroll { overflow-x: auto; padding: 5px; margin: 10px -5px 0; }
  .scale, .matrix { font: var(--plot-axis); color: var(--muted); }
  .matrix { padding-inline-end: 10px; display: grid; gap: 4px; align-items: center; text-align: center; }
  .lit { color: var(--ink); font-weight: 650; }
  .header span { font: var(--plot-axis); color: var(--ink-2); }
  @container (max-width: 390px) {
    .matrix { gap: 3px; font-size: 11px; }
    .header { display: grid; }
  }
  .col { white-space: nowrap; justify-self: center; }
  .row { text-align: right; padding-inline-end: 5px; }
  button { height: 29px; border-radius: 3px; cursor: pointer; background: color-mix(in srgb, var(--tone) var(--shade), var(--paper)); }
  button[aria-pressed="true"] { outline: 2px solid var(--ink); outline-offset: 1px; }
  .scale { margin-top: 8px; justify-content: end; align-items: center; }
  i { width: 86px; height: 7px; border-radius: 5px; background: linear-gradient(to right, color-mix(in srgb, var(--tone) 8%, var(--paper)), var(--tone)); }
</style>
