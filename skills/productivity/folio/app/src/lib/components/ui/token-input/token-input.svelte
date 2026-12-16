<script lang="ts">
  import X from "@lucide/svelte/icons/x";
  import { TokenInput, TokenInputEditor, TokenInputToken, TokenInputTokenRemove, type TokenInputValue } from "@ui-sdk/svelte/token-input";
  import { TriggerMenu, TriggerMenuContent, TriggerMenuEmpty, TriggerMenuItem, TriggerMenuList, type TriggerMenuDataItem } from "@ui-sdk/svelte/trigger-menu";

  let { label, options, value = $bindable([]), trigger = "@", placeholder }: {
    label: string;
    options: TriggerMenuDataItem[];
    value?: TokenInputValue;
    trigger?: string;
    placeholder?: string;
  } = $props();
  const id = $props.id();
</script>

<div class="grid min-w-0 gap-1.5">
  <span {id} class="text-sm font-medium">{label}</span>
  <TokenInput bind:value>
    {#snippet token(part)}
      <TokenInputToken class="inline-flex max-w-full items-center gap-1 rounded-compact bg-segment-track ps-1.5 text-sm font-medium data-selected:ring-1 data-selected:ring-ring">
        <span class="truncate">{part.label}</span>
        <TokenInputTokenRemove class="grid size-6 cursor-pointer place-items-center text-muted-foreground hover:text-foreground">
          <X size={14} aria-hidden="true"/>
        </TokenInputTokenRemove>
      </TokenInputToken>
    {/snippet}
    <TokenInputEditor aria-labelledby={id} placeholder={placeholder ?? "Type " + trigger + " for suggestions"}
      class="control-field min-h-16 px-3 py-2 text-sm leading-6 wrap-anywhere data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] pointer-coarse:text-base"/>
    <TriggerMenu triggers={[{ char: trigger, type: "reference", items: options }]}>
      <TriggerMenuContent class="choice-popup w-56">
        <TriggerMenuEmpty class="p-2 text-muted-foreground">No matches</TriggerMenuEmpty>
        <TriggerMenuList>
          {#snippet children(state)}
            {#each state.items as TriggerMenuDataItem[] as item (item.value)}
              <TriggerMenuItem value={item.value} label={item.label} class="choice-row">{item.label}</TriggerMenuItem>
            {/each}
          {/snippet}
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  </TokenInput>
</div>
