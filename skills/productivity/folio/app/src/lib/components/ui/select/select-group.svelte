<script lang="ts">
	import { SelectGroup } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof SelectGroup>> = $props();
</script>

<SelectGroup
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("scroll-my-1", className)}
	{...restProps}
/>
