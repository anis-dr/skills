<script lang="ts">
	import { TooltipArrow, TooltipContent } from "@ui-sdk/svelte/tooltip";
	import type { ComponentProps } from "svelte";
	import { getHoverable } from "./tooltip-provider.svelte";
	import { cn } from "#lib/utils.js";
	import { bindRef, usePortal, type PartProps, type PortalOptions } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		sideOffset = 8,
		side = "top",
		children: content,
		child,
		arrowClasses,
		portalProps,
		...restProps
	}: PartProps<ComponentProps<typeof TooltipContent>> & {
		arrowClasses?: string;
		portalProps?: PortalOptions;
	} = $props();

	const portal = usePortal();
	const hoverable = getHoverable();
</script>

<TooltipContent
	{@attach bindRef(node => ref = node)}
	container={portal(portalProps)}
	render={child}
	{sideOffset}
	{side}
	class={cn(
		"inline-flex w-fit max-w-[min(20rem,90vw,var(--available-width))] items-center gap-1.5 overflow-visible rounded-compact bg-foreground px-2.5 py-1.5 text-xs font-medium leading-snug text-background shadow-control has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:rounded-sm",
		"origin-(--transform-origin) motion-safe:transition-[opacity,scale] data-instant:transition-none data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0",
		!hoverable() && "pointer-events-none",
		className
	)}
	{...restProps}
>
	{#snippet children(state)}
		{@render content?.(state)}
		<TooltipArrow
			class={cn(
				"pointer-events-none absolute size-2 rotate-45 rounded-[2px] bg-foreground data-[side=top]:-bottom-1 data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1",
				arrowClasses
			)}
		/>
	{/snippet}
</TooltipContent>
