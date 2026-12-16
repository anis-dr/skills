<script lang="ts">
	import { TabsPanel } from "@ui-sdk/svelte/tabs";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<ComponentProps<typeof TabsPanel>, HTMLDivElement> = $props();
</script>

<TabsPanel
	{@attach node => { ref = node; return () => { ref = null; }; }}
	class={cn("control-focus min-w-0 flex-1 rounded-compact text-sm", className)}
	{...restProps}
/>
