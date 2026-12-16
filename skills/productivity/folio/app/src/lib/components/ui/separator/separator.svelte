<script lang="ts">
	import { Separator } from "@ui-sdk/svelte/separator";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<ComponentProps<typeof Separator>, HTMLDivElement> = $props();
</script>

<Separator
	{@attach node => { ref = node; return () => { ref = null; }; }}
	class={cn(
		"shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
		className
	)}
	{...restProps}
/>
