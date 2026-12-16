<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const toggleVariants = tv({
		base: "control-focus group/toggle inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control text-sm font-medium text-ink-2 whitespace-nowrap select-none not-data-disabled:hover:bg-accent not-data-disabled:hover:text-foreground data-pressed:bg-track data-pressed:text-foreground motion-safe:transition-colors data-disabled:cursor-not-allowed data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
		variants: {
			variant: {
				default: "bg-transparent",
				outline: "border border-edge bg-card shadow-control",
			},
			size: {
				default: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
				sm: "h-7 min-w-7 rounded-compact px-2.5 text-[length:var(--text-label)] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
				lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	});

	export type ToggleVariant = VariantProps<typeof toggleVariants>["variant"];
	export type ToggleSize = VariantProps<typeof toggleVariants>["size"];
	export type ToggleVariants = VariantProps<typeof toggleVariants>;
</script>

<script lang="ts">
	import { Toggle } from "@ui-sdk/svelte/toggle";
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		pressed = $bindable(false),
		onPressedChange,
		disabled,
		class: className,
		size = "default",
		variant = "default",
		...restProps
	}: WithElementRef<WithoutChildren<HTMLButtonAttributes>, HTMLButtonElement> & ToggleVariants & {
		pressed?: boolean;
		onPressedChange?: (pressed: boolean) => void;
		children?: Snippet<[{ pressed: boolean }]>;
		value?: string;
	} = $props();
</script>

<Toggle
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:pressed={() => pressed, next => { pressed = next === true; onPressedChange?.(pressed); }}
	disabled={!!disabled}
	class={cn(toggleVariants({ variant, size }), className)}
	{...restProps}
/>
