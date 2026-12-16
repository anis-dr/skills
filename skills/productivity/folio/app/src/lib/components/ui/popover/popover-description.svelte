<script lang="ts">
	import { PopoverDescription } from "@ui-sdk/svelte/popover";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, type PartProps } from "./parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof PopoverDescription>> = $props();
</script>

<PopoverDescription
	{@attach bindRef(node => ref = node)}
	render={child}
	class={cn("m-0 text-sm text-muted-foreground leading-relaxed", className)}
	{...restProps}
/>
