<script lang="ts">
	import { SelectGroupLabel } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof SelectGroupLabel>> = $props();
</script>

<SelectGroupLabel
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("text-muted-foreground px-2 py-1 text-xs font-medium", className)}
	{...restProps}
/>
