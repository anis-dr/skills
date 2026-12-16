<script lang="ts">
	import { TooltipTrigger } from "@ui-sdk/svelte/tooltip";
	import type { ComponentProps } from "svelte";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof TooltipTrigger>> = $props();
</script>

<TooltipTrigger
	{@attach bindRef(node => ref = node)}
	render={child}
	class={className ?? (child || restProps.render ? undefined : buttonVariants({ variant: "ghost", size: "sm" }))}
	{...restProps}
/>
