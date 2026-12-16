<script lang="ts">
	import { DialogDescription } from "@ui-sdk/svelte/dialog";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof DialogDescription>> = $props();
</script>

<DialogDescription
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("m-0 text-muted-foreground text-sm leading-relaxed *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground", className)}
	{...restProps}
/>
