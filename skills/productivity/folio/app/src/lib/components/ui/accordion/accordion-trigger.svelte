<script lang="ts">
	import { Accordion as AccordionPrimitive } from "bits-ui";
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { cn, type WithoutChild } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		level = 3,
		children,
		...restProps
	}: WithoutChild<AccordionPrimitive.TriggerProps> & {
		level?: AccordionPrimitive.HeaderProps["level"];
	} = $props();
</script>

<AccordionPrimitive.Header {level} class="m-0 flex text-sm tracking-normal">
	<AccordionPrimitive.Trigger
		data-slot="accordion-trigger"
		bind:ref
		class={cn(
			"control-focus group/accordion-trigger relative flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-compact py-3 text-left text-sm font-medium leading-snug text-ink-2 transition-colors hover:text-foreground data-open:text-foreground disabled:pointer-events-none disabled:opacity-45",
			className
		)}
		{...restProps}
	>
		{@render children?.()}
		<ChevronDownIcon data-slot="accordion-trigger-icon" class="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200 group-aria-expanded/accordion-trigger:rotate-180" />
	</AccordionPrimitive.Trigger>
</AccordionPrimitive.Header>
