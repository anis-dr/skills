<script lang="ts">
	import { SelectContent, SelectList } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef, usePortal, type PortalOptions } from "../popover/parts.js";
	import { getSelectOptions } from "./select.svelte";
	import SelectScrollDownButton from "./select-scroll-down-button.svelte";
	import SelectScrollUpButton from "./select-scroll-up-button.svelte";

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 4,
		portalProps,
		children,
		preventScroll = true,
		forceMount,
		...restProps
	}: WithElementRef<ComponentProps<typeof SelectContent>> & {
		portalProps?: PortalOptions;
		preventScroll?: boolean;
		forceMount?: boolean;
	} = $props();

	const portal = usePortal();
	const options = getSelectOptions();
	$effect(() => {
		options.preventScroll = preventScroll;
	});
</script>

<SelectContent
	{@attach bindRef(node => ref = node)}
	container={portal(portalProps)}
	keepMounted={forceMount}
	{sideOffset}
	class={cn(
		"m-0 min-w-[max(9rem,var(--anchor-width))] max-w-(--available-width) max-h-[min(20rem,var(--available-height))] overflow-hidden rounded-[10px] border-0 bg-popover p-0 text-popover-foreground shadow-overlay ring-1 ring-edge outline-none",
		"origin-(--transform-origin) motion-safe:transition-[opacity,scale] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0",
		className
	)}
	{...restProps}
>
	<SelectScrollUpButton />
	<SelectList class="max-h-[inherit] scroll-py-6 overflow-x-hidden overflow-y-auto overscroll-contain p-1 outline-none" {children} />
	<SelectScrollDownButton />
</SelectContent>
