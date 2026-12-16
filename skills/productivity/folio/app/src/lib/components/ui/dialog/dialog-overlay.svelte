<script lang="ts">
	import { DialogBackdrop } from "@ui-sdk/svelte/dialog";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof DialogBackdrop>> = $props();
</script>

<DialogBackdrop
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("fixed inset-0 bg-black/25 dark:bg-black/45 motion-safe:transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0", className)}
	{...restProps}
/>
