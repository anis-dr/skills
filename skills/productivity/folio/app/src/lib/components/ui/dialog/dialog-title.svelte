<script lang="ts">
	import { DialogTitle } from "@ui-sdk/svelte/dialog";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		level = 2,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof DialogTitle>> & { level?: 1 | 2 | 3 | 4 | 5 | 6 } = $props();
</script>

<DialogTitle
	{@attach bindRef(node => ref = node)}
	aria-level={level}
	render={child}
	class={cn("m-0 text-base leading-snug font-semibold tracking-tight", className)}
	{...restProps}
/>
