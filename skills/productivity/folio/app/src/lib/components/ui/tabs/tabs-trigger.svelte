<script lang="ts">
	import { Tabs as TabsPrimitive } from "bits-ui";
	import { cn } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: TabsPrimitive.TriggerProps = $props();
</script>

<TabsPrimitive.Trigger
	bind:ref
	data-slot="tabs-trigger"
	class={cn(
		"control-focus group/tab relative inline-flex min-h-7 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-control px-2.5 py-1 text-center text-[length:var(--text-label)] font-medium leading-tight wrap-anywhere text-balance tabular-nums transition-colors select-none sm:px-3",
		"hover:text-foreground data-active:text-foreground disabled:pointer-events-none disabled:opacity-45 data-vertical:w-full data-vertical:justify-start group-data-[variant=line]/tabs-list:min-h-9",
		"[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
		className
	)}
	{...restProps}
>
	<span
		aria-hidden="true"
		data-slot="tabs-indicator"
		class="pointer-events-none absolute -z-10 opacity-0 group-data-active/tab:opacity-100
			group-data-[variant=default]/tabs-list:inset-0 group-data-[variant=default]/tabs-list:rounded-control group-data-[variant=default]/tabs-list:bg-segment-thumb group-data-[variant=default]/tabs-list:shadow-segment
			group-data-[variant=line]/tabs-list:bg-foreground group-data-[variant=line]/tabs-list:group-data-horizontal/tab:inset-x-0 group-data-[variant=line]/tabs-list:group-data-horizontal/tab:-bottom-px group-data-[variant=line]/tabs-list:group-data-horizontal/tab:h-0.5
			group-data-[variant=line]/tabs-list:group-data-vertical/tab:inset-y-0 group-data-[variant=line]/tabs-list:group-data-vertical/tab:-end-px group-data-[variant=line]/tabs-list:group-data-vertical/tab:w-0.5"
	></span>
	{@render children?.()}
</TabsPrimitive.Trigger>
