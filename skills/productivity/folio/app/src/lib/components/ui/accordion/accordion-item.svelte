<script lang="ts">
	import { AccordionItem } from "@ui-sdk/svelte/accordion";
	import { cn } from "#lib/utils.js";
	import type { ComponentProps } from "svelte";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof AccordionItem>> = $props();
</script>

<AccordionItem
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("border-border not-last:border-b", className)}
	{...restProps}
/>
