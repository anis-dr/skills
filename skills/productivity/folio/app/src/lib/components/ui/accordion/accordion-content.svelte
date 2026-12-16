<script lang="ts">
	import { AccordionPanel } from "@ui-sdk/svelte/accordion";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import type { ComponentProps } from "svelte";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		children: content,
		forceMount,
		...restProps
	}: WithElementRef<ComponentProps<typeof AccordionPanel>> & { forceMount?: boolean } = $props();
</script>

<AccordionPanel
	{@attach bindRef(node => ref = node)}
	keepMounted={forceMount}
	class="h-(--accordion-panel-height) overflow-hidden text-sm text-ink-2 motion-safe:transition-[height] motion-safe:duration-200 data-starting-style:h-0 data-ending-style:h-0 motion-safe:data-ending-style:duration-150"
	{...restProps}
>
	{#snippet children(state)}
		<div
			data-slot="accordion-content"
			class={cn(
				"pb-3 leading-relaxed [&_p]:my-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
				className
			)}
		>
			{@render content?.(state)}
		</div>
	{/snippet}
</AccordionPanel>
