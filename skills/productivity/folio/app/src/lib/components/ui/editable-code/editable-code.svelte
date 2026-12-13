<script module lang="ts">
  export type CodeValue = string | number | boolean;
  export type CodeField = { key: string; label: string; options: readonly CodeValue[] };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";

  let { code, fields, values = $bindable({}), filename, onchange, children }: {
    code: string; fields: readonly CodeField[]; values?: Record<string, CodeValue>;
    filename?: string; onchange?: (values: Record<string, CodeValue>) => void;
    children?: Snippet<[Record<string, CodeValue>]>;
  } = $props();

  // Only the option index comes from the DOM. Keep the value and its type in author data.
  const parts = $derived.by(() => {
    const lookup = new Map<string, CodeField>();
    for (const field of fields) {
      if (lookup.has(field.key)) throw new Error("Duplicate code field " + field.key);
      if (!field.options.length || field.options.some(v =>
        typeof v !== "string" && typeof v !== "boolean" && !Number.isFinite(v)
      )) throw new Error("Invalid code options for " + field.key);
      lookup.set(field.key, field);
    }
    return code.split(/\{\{([A-Za-z_]\w*)\}\}/g).map((part, i) => {
      if (!(i % 2)) return part;
      const field = lookup.get(part);
      if (!field) throw new Error("Unknown code field " + part);
      return field;
    });
  });
  const current = $derived(Object.fromEntries(fields.map(({key, options}) => [
    key, options.includes(values[key]) ? values[key] : options[0]
  ])));
  function choose(field: CodeField, index: number) {
    const value = field.options[index];
    if (value === undefined) return;
    values = { ...current, [field.key]: value };
    onchange?.(values);
  }
</script>

<div data-slot="editable-code">
  {#if filename}<div class="file">{filename}</div>{/if}
  <div class="source">
    {#each parts as part}
      {#if typeof part === "string"}{part}{:else}
        <span class="token">
          <span aria-hidden="true">{#each part.options as option}<span class:hidden-value={option !== current[part.key]}>{option}</span>{/each}</span>
          <ChevronDown size={14} aria-hidden="true" />
          <select aria-label={part.label} onchange={e => choose(part, e.currentTarget.selectedIndex)}>
            {#each part.options as option, index}
              <option value={index} selected={option === current[part.key]}>{option}</option>
            {/each}
          </select>
        </span>
      {/if}
    {/each}
  </div>
  {#if children}<div class="result">{@render children(current)}</div>{/if}
</div>

<style>
  [data-slot="editable-code"] {
    border: 1px solid var(--line); border-radius: var(--radius); background: var(--code-bg);
    color: var(--ink); font: 400 var(--text-small)/1.5 var(--sans);
  }
  .file, .result { padding: 12px var(--panel-inset); }
  .file { color: var(--muted); border-bottom: 1px solid var(--line); font: var(--text-label)/1.5 var(--mono); }
  .source {
    padding: var(--panel-inset); font: var(--text-code)/1.8 var(--mono);
    white-space: pre-wrap; overflow-wrap: anywhere;
  }
  .token {
    position: relative; display: inline-flex; align-items: center; gap: 3px;
    max-width: 100%; padding: 2px 4px 2px 7px; border-radius: 6px;
    color: var(--blue); background: var(--blue-bg); font-weight: 500;
  }
  .token:focus-within { outline: 2px solid var(--blue); outline-offset: 2px; }
  .token > span { display: grid; min-width: 0; text-align: center; }
  .token > span > span { grid-area: 1 / 1; }
  .hidden-value { visibility: hidden; }
  select { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; font-size: 16px; }
  .result {
    background: var(--paper); border-top: 1px solid var(--line);
    border-radius: 0 0 var(--radius) var(--radius);
  }
  @media (scripting: none), print {
    select, .token :global(svg) { display: none; }
    .token { padding: 0; background: none; }
  }
</style>
