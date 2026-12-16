<script lang="ts">
	import { DialogContent, DialogClose } from "@ui-sdk/svelte/dialog";
	import XIcon from "@lucide/svelte/icons/x";
	import type { ComponentProps } from "svelte";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import { bindRef, usePortal, type PortalOptions } from "../popover/parts.js";
	import DialogOverlay from "./dialog-overlay.svelte";

	let {
		ref = $bindable(null),
		class: className,
		portalProps,
		children: content,
		showCloseButton = true,
		forceMount,
		...restProps
	}: WithElementRef<ComponentProps<typeof DialogContent>> & {
		portalProps?: PortalOptions;
		showCloseButton?: boolean;
		forceMount?: boolean;
	} = $props();

	const portal = usePortal();
</script>

<DialogOverlay />
<DialogContent
	{@attach bindRef(node => ref = node)}
	container={portal(portalProps)}
	keepMounted={forceMount}
	class={cn(
		"fixed top-1/2 left-1/2 m-0 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-lg border-0 bg-popover p-4 text-sm text-popover-foreground shadow-overlay ring-1 ring-edge outline-none sm:max-w-sm",
		"motion-safe:transition-[opacity,scale] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0",
		className
	)}
	{...restProps}
>
	{#snippet children(state)}
		{@render content?.(state)}
		{#if showCloseButton}
			<DialogClose
				aria-label="Close"
				class={buttonVariants({ variant: "ghost", size: "icon-sm", class: "absolute top-2 right-2" })}
			>
				<XIcon aria-hidden="true" />
			</DialogClose>
		{/if}
	{/snippet}
</DialogContent>
