<script lang="ts">
	import { PopoverContent } from "@ui-sdk/svelte/popover";
	import type { ComponentProps } from "svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, usePortal, type PartProps, type PortalOptions } from "./parts.js";

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 4,
		align = "center",
		portalProps,
		forceMount,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof PopoverContent>> & {
		portalProps?: PortalOptions;
		forceMount?: boolean;
	} = $props();

	const portal = usePortal();
</script>

<PopoverContent
	{@attach bindRef(node => ref = node)}
	container={portal(portalProps)}
	keepMounted={forceMount}
	render={child}
	{sideOffset}
	{align}
	class={cn(
		"flex w-72 max-w-[min(calc(100vw-2rem),var(--available-width))] max-h-(--available-height) flex-col gap-3 overflow-y-auto overscroll-contain rounded-[12px] bg-popover p-4 text-sm text-popover-foreground shadow-overlay ring-1 ring-edge outline-none",
		"origin-(--transform-origin) motion-safe:transition-[opacity,scale] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0",
		className
	)}
	{...restProps}
/>
