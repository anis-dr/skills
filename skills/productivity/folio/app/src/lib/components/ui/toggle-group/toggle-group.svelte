<script lang="ts" module>
	import { createContext } from "svelte";
	import type { ToggleVariants } from "#lib/components/ui/toggle/index.js";

	interface ToggleGroupContext extends ToggleVariants {
		spacing: number;
		rovingFocus: boolean;
		orientation: "horizontal" | "vertical";
	}

	export const [getToggleGroupCtx, setToggleGroupCtx] = createContext<ToggleGroupContext>();
</script>

<script lang="ts" generics="T extends 'single' | 'multiple'">
	import { ToggleGroup } from "@ui-sdk/svelte/toggle";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	type Value = T extends "multiple" ? string[] : string;

	let {
		ref = $bindable(null),
		value = $bindable(),
		type,
		onValueChange,
		class: className,
		size = "default",
		spacing = 0,
		orientation = "horizontal",
		variant = "default",
		rovingFocus = true,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & ToggleVariants & {
		type: T;
		value?: Value;
		onValueChange?: (value: Value) => void;
		spacing?: number;
		orientation?: "horizontal" | "vertical";
		disabled?: boolean;
		loop?: boolean;
		rovingFocus?: boolean;
	} = $props();

	setToggleGroupCtx({
		get variant() { return variant; },
		get size() { return size; },
		get spacing() { return spacing; },
		get orientation() { return orientation; },
		get rovingFocus() { return rovingFocus; },
	});

	// The SDK always uses an array, including an empty one for no selection.
	function asArray(current: string | string[] | undefined) {
		return Array.isArray(current) ? current : current ? [current] : [];
	}
	const selected = $derived(asArray(value));
	function select(next: string[]) {
		value = (type === "multiple" ? next : next[0] ?? "") as Value;
		onValueChange?.(value);
	}
</script>

<ToggleGroup
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:value={() => selected, select}
	multiple={type === "multiple"}
	deselectable
	{orientation}
	data-variant={variant}
	data-size={size}
	data-spacing={spacing}
	style={`gap: ${spacing * 0.25}rem`}
	class={cn(
		"group/toggle-group flex w-fit flex-row items-center rounded-control data-[size=sm]:rounded-compact data-vertical:flex-col data-vertical:items-stretch",
		spacing === 0 && variant === "outline" && "shadow-control",
		className
	)}
	{...restProps}
/>
