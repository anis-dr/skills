<script lang="ts">
	import { SelectTrigger } from "@ui-sdk/svelte/select";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		children: label,
		size = "default",
		...restProps
	}: WithElementRef<ComponentProps<typeof SelectTrigger>> & {
		size?: "sm" | "default";
	} = $props();
</script>

<SelectTrigger
	{@attach bindRef(node => ref = node)}
	data-size={size}
	class={cn(
		"control-field flex w-fit max-w-full cursor-pointer items-center justify-between gap-2 py-1 pr-2 pl-2.5 text-sm font-medium whitespace-nowrap select-none data-placeholder:text-muted-foreground data-open:border-foreground/30 data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-compact data-[size=sm]:text-[length:var(--text-label)] motion-reduce:transition-none",
		"*:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
		className
	)}
	{...restProps}
>
	{#snippet children(state)}
		{@render label?.(state)}
		<ChevronDownIcon aria-hidden="true" class="text-muted-foreground size-3.5" />
	{/snippet}
</SelectTrigger>
