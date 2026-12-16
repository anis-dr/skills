<script lang="ts">
	import { AccordionHeader, AccordionTrigger } from "@ui-sdk/svelte/accordion";
	import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import type { ComponentProps } from "svelte";
	import { bindRef } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		level = 3,
		children: label,
		...restProps
	}: WithElementRef<ComponentProps<typeof AccordionTrigger>> & {
		level?: 1 | 2 | 3 | 4 | 5 | 6;
	} = $props();
</script>

<AccordionHeader class="m-0 flex text-sm tracking-normal">
	{#snippet render({ props })}
		<svelte:element this={`h${level}`} {...props}>
			<AccordionTrigger
				{@attach bindRef(node => ref = node)}
				class={cn(
					"control-focus group/accordion-trigger flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-compact py-3 text-left text-sm font-medium leading-snug text-ink-2 motion-safe:transition-colors hover:text-foreground data-open:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-45",
					className
				)}
				{...restProps}
			>
				{#snippet children(state)}
					{@render label?.(state)}
					<ChevronDownIcon
						aria-hidden="true"
						data-slot="accordion-trigger-icon"
						class="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200 group-aria-expanded/accordion-trigger:rotate-180"
					/>
				{/snippet}
			</AccordionTrigger>
		</svelte:element>
	{/snippet}
</AccordionHeader>
