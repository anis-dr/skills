<script lang="ts">
  import { Combobox, ComboboxLabel, ComboboxInput, ComboboxTrigger, ComboboxContent,
    ComboboxList, ComboboxItem, ComboboxItemIndicator, ComboboxEmpty } from "@ui-sdk/svelte/combobox";
  import Check from "@lucide/svelte/icons/check";
  import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";

  let { label, options, value = $bindable(null), placeholder = "Search…" }: {
    label: string;
    options: readonly { value: string; label: string; disabled?: boolean }[];
    value?: string | null;
    placeholder?: string;
  } = $props();
</script>

<Combobox bind:value>
  <div class="grid min-w-0 gap-1.5">
    <ComboboxLabel class="text-sm font-medium">{label}</ComboboxLabel>
    <div class="relative">
      <ComboboxInput {placeholder} class="control-field h-9 w-full ps-3 pe-10 text-sm pointer-coarse:text-base"/>
      <ComboboxTrigger aria-label={"Show options for " + label} class="control-focus absolute inset-y-0 end-0 grid w-9 cursor-pointer place-items-center rounded-control text-muted-foreground hover:text-foreground">
        <ChevronsUpDown size={15} aria-hidden="true"/>
      </ComboboxTrigger>
    </div>
  </div>
  <ComboboxContent class="choice-popup w-(--anchor-width)">
    <ComboboxEmpty class="p-2 text-muted-foreground">No matches</ComboboxEmpty>
    <ComboboxList>
      {#each options as option (option.value)}
        <ComboboxItem {...option} class="choice-row">
          <span>{option.label}</span>
          <ComboboxItemIndicator><Check size={15} aria-hidden="true"/></ComboboxItemIndicator>
        </ComboboxItem>
      {/each}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
