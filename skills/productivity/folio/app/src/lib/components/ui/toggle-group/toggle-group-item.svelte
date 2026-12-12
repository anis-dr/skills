<script lang="ts">
	import { ToggleGroup as ToggleGroupPrimitive } from "bits-ui";
	import { type ToggleVariants, toggleVariants } from "#lib/components/ui/toggle/index.js";
	import { cn } from "#lib/utils.js";
	import { getToggleGroupCtx } from "./toggle-group.svelte";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		size,
		variant,
		...restProps
	}: ToggleGroupPrimitive.ItemProps & ToggleVariants = $props();

	const ctx = getToggleGroupCtx();
</script>

<ToggleGroupPrimitive.Item
	bind:ref
	data-slot="toggle-group-item"
	data-variant={ctx.variant || variant}
	data-size={ctx.size || size}
	data-spacing={ctx.spacing}
	class={cn(
		toggleVariants({ variant: ctx.variant || variant, size: ctx.size || size }),
		"shrink-0 focus:z-10",
		ctx.spacing === 0 && [
			"rounded-none px-2 shadow-none has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
			ctx.orientation === "vertical"
				? "first:rounded-t-[inherit] last:rounded-b-[inherit] not-first:border-t-0"
				: "first:rounded-s-[inherit] last:rounded-e-[inherit] not-first:border-s-0",
		],
		className
	)}
	{value}
	{...restProps}
/>
