<script lang="ts">
	import { SelectScrollDownArrow } from "@ui-sdk/svelte/select";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<ComponentProps<typeof SelectScrollDownArrow>> = $props();
</script>

<SelectScrollDownArrow
	{@attach bindRef(node => ref = node)}
	class={cn("absolute inset-x-0 bottom-0 z-10 flex h-6 cursor-default items-center justify-center bg-popover text-muted-foreground hover:text-foreground", className)}
	{...restProps}
>
	<ChevronDownIcon aria-hidden="true" class="size-4" />
</SelectScrollDownArrow>
