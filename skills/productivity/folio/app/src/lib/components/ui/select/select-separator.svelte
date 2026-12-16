<script lang="ts">
	import { SelectSeparator } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof SelectSeparator>> = $props();
</script>

<SelectSeparator
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("bg-border -mx-1 my-1 h-px pointer-events-none", className)}
	{...restProps}
/>
