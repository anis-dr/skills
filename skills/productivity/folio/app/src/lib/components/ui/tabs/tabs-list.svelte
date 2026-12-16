<script lang="ts" module>
	import { tv, type VariantProps } from "tailwind-variants";

	export const tabsListVariants = tv({
		base: "group/tabs-list relative isolate inline-flex w-fit max-w-full items-stretch text-muted-foreground data-vertical:h-fit data-vertical:shrink-0 data-vertical:flex-col",
		variants: {
			variant: {
				default: "rounded-[10px] bg-segment-track p-0.5 data-horizontal:inline-grid data-horizontal:grid-flow-col data-horizontal:auto-cols-fr not-has-data-visible:[&>[data-selected]]:bg-segment-thumb not-has-data-visible:[&>[data-selected]]:shadow-segment",
				line: "gap-1 border-border data-horizontal:border-b data-vertical:border-e not-has-data-visible:[&>[data-selected]]:underline not-has-data-visible:[&>[data-selected]]:underline-offset-4",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	});

	export type TabsListVariant = VariantProps<typeof tabsListVariants>["variant"];
</script>

<script lang="ts">
	import { TabsIndicator, TabsList } from "@ui-sdk/svelte/tabs";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		variant = "default",
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
		variant?: TabsListVariant;
	} = $props();
</script>

<TabsList
	{@attach node => { ref = node; return () => { ref = null; }; }}
	data-variant={variant}
	class={cn(tabsListVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
	<TabsIndicator
		class={cn(
			"pointer-events-none absolute -z-10 hidden data-visible:block motion-safe:transition-[left,top,width,height] motion-safe:duration-200 data-[activation-direction=none]:transition-none",
			variant === "line"
				? "bg-foreground data-horizontal:-bottom-px data-horizontal:left-(--active-tab-left) data-horizontal:h-0.5 data-horizontal:w-(--active-tab-width) data-vertical:-end-px data-vertical:top-(--active-tab-top) data-vertical:h-(--active-tab-height) data-vertical:w-0.5"
				: "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-control bg-segment-thumb shadow-segment"
		)}
	/>
</TabsList>
