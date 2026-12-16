<script lang="ts">
	import { Toggle } from "@ui-sdk/svelte/toggle";
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { type ToggleVariants, toggleVariants } from "#lib/components/ui/toggle/index.js";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";
	import { getToggleGroupCtx } from "./toggle-group.svelte";

	let {
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		disabled,
		children,
		size,
		variant,
		...restProps
	}: WithElementRef<WithoutChildren<HTMLButtonAttributes>, HTMLButtonElement> & ToggleVariants & {
		value: string;
		children?: Snippet<[{ pressed: boolean }]>;
	} = $props();

	const ctx = getToggleGroupCtx();
</script>

<Toggle
	disabled={!!disabled}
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
>
	{#snippet render({ props, state })}
		<button {...props} bind:this={ref} tabindex={ctx.rovingFocus ? Number(props.tabindex) : 0}>
			{@render children?.(state)}
		</button>
	{/snippet}
</Toggle>
