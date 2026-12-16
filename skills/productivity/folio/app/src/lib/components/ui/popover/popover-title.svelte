<script lang="ts">
	import { PopoverTitle } from "@ui-sdk/svelte/popover";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "./parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof PopoverTitle>> = $props();
</script>

<PopoverTitle
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("m-0 text-sm font-semibold leading-snug tracking-normal", className)}
	{...restProps}
/>
