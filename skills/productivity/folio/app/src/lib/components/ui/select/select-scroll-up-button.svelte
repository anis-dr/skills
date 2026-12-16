<script lang="ts">
	import { SelectScrollUpArrow } from "@ui-sdk/svelte/select";
	import ChevronUpIcon from "@lucide/svelte/icons/chevron-up";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<ComponentProps<typeof SelectScrollUpArrow>> = $props();
</script>

<SelectScrollUpArrow
	{@attach bindRef(node => ref = node)}
	class={cn("absolute inset-x-0 top-0 z-10 flex h-6 cursor-default items-center justify-center bg-popover text-muted-foreground hover:text-foreground", className)}
	{...restProps}
>
	<ChevronUpIcon aria-hidden="true" class="size-4" />
</SelectScrollUpArrow>
