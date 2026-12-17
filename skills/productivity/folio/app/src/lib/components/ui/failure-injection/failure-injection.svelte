<script lang="ts" generics="T extends string">
  import { Segmented } from "../segmented";

  let { options, label = "Failure", value = $bindable(), onchange }: {
    options: readonly { value: T; label: string; disabled?: boolean }[];
    label?: string;
    value?: T;
    onchange?: (value: T) => void;
  } = $props();

  const selected = $derived(value ?? options.find(o => !o.disabled)?.value);
  function choose(next: T) {
    value = next;
    onchange?.(next);
  }
</script>

<div data-slot="failure-injection">
  <span>{label}</span>
  <div class="switch">
    <Segmented {label} {options} value={selected} onchange={choose}/>
  </div>
  <strong>{options.find(o => o.value === selected)?.label}</strong>
</div>

<style>
  [data-slot="failure-injection"] {
    display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 8px 12px;
    font: 500 var(--text-label)/1.4 var(--sans); color: var(--ink-2);
  }
  /* WebKit can retain the indicator’s old scroll extent after a rotation. */
  .switch { max-width: 100%; overflow: clip; overflow-clip-margin: 5px; }
  strong { display: none; }
  @media (scripting: none), print {
    .switch { display: none; }
    strong { display: block; }
  }
</style>
