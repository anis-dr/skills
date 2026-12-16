<script lang="ts">
	import { SelectItem, SelectItemIndicator } from "@ui-sdk/svelte/select";
	import CheckIcon from "@lucide/svelte/icons/check";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		value,
		label,
		children: content,
		...restProps
	}: WithElementRef<ComponentProps<typeof SelectItem>> & { value: string } = $props();
</script>

<SelectItem
	{@attach bindRef(node => ref = node)}
	{value}
	{label}
	class={cn(
		"relative flex w-full cursor-pointer items-center gap-1.5 rounded-compact py-1.5 pr-8 pl-2 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium data-disabled:cursor-not-allowed data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
		className
	)}
	{...restProps}
>
	{#snippet children(state)}
		<span class="flex min-w-0 items-center gap-2 wrap-anywhere">
			{#if content}
				{@render content(state)}
			{:else}
				{label ?? value}
			{/if}
		</span>
		<SelectItemIndicator class="pointer-events-none absolute right-2">
			<CheckIcon aria-hidden="true" class="size-3.5" />
		</SelectItemIndicator>
	{/snippet}
</SelectItem>
