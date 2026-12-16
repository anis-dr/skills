<script lang="ts">
	import { TabsTab } from "@ui-sdk/svelte/tabs";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { getTabsDisabled } from "./tabs.svelte";

	let {
		ref = $bindable(null),
		class: className,
		value,
		disabled,
		...restProps
	}: WithElementRef<HTMLButtonAttributes, HTMLButtonElement> & { value: string } = $props();

	const tabsDisabled = getTabsDisabled();
</script>

<TabsTab
	{@attach node => { ref = node; return () => { ref = null; }; }}
	{value}
	disabled={tabsDisabled() || !!disabled}
	class={cn(
		"control-focus inline-flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-control px-2.5 py-1 text-center text-[length:var(--text-label)] font-medium leading-tight wrap-anywhere text-balance tabular-nums select-none sm:px-3 motion-safe:transition-colors",
		"not-data-disabled:hover:text-foreground data-selected:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45 data-vertical:w-full data-vertical:justify-start group-data-[variant=line]/tabs-list:min-h-9",
		"[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
		className
	)}
	{...restProps}
/>
