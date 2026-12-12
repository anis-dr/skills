<script lang="ts" generics="T extends string">
  import * as Tabs from "../tabs";

  let { options, value = $bindable(), label, onchange }: {
    options: readonly { value: T; label: string; disabled?: boolean }[];
    value?: T;
    label: string;
    onchange?: (value: T) => void;
  } = $props();
</script>

<Tabs.Root value={value ?? options.find(o => !o.disabled)?.value} onValueChange={next => {
  value = next as T;
  onchange?.(next as T);
}}>
  <Tabs.List aria-label={label}>
    {#each options as option (option.value)}
      <Tabs.Trigger value={option.value} disabled={option.disabled}>{option.label}</Tabs.Trigger>
    {/each}
  </Tabs.List>
</Tabs.Root>
