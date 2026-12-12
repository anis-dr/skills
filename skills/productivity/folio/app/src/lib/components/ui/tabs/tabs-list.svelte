<script lang="ts" module>
	import { tv, type VariantProps } from "tailwind-variants";

	export const tabsListVariants = tv({
		base: "group/tabs-list relative isolate inline-flex w-fit max-w-full items-stretch text-muted-foreground data-vertical:h-fit data-vertical:shrink-0 data-vertical:flex-col",
		variants: {
			variant: {
				default: "rounded-[10px] bg-segment-track p-0.5 data-horizontal:inline-grid data-horizontal:grid-flow-col data-horizontal:auto-cols-fr",
				line: "gap-1 border-border data-horizontal:border-b data-vertical:border-e",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	});

	export type TabsListVariant = VariantProps<typeof tabsListVariants>["variant"];
</script>

<script lang="ts">
	import { Tabs as TabsPrimitive } from "bits-ui";
	import { cn } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		variant = "default",
		class: className,
		...restProps
	}: TabsPrimitive.ListProps & {
		variant?: TabsListVariant;
	} = $props();
</script>

<TabsPrimitive.List
	bind:ref
	data-slot="tabs-list"
	data-variant={variant}
	class={cn(tabsListVariants({ variant }), className)}
	{...restProps}
/>
