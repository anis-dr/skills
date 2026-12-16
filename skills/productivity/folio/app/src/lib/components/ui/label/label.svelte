<script lang="ts">
	import { Label } from "@ui-sdk/svelte/label";
	import type { HTMLLabelAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<HTMLLabelAttributes, HTMLLabelElement> = $props();
</script>

<Label
	{@attach node => { ref = node; return () => { ref = null; }; }}
	class={cn(
		"flex items-center gap-2 text-sm leading-snug font-medium text-foreground select-none group-data-disabled:pointer-events-none group-data-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
		className
	)}
	{...restProps}
/>
