<script lang="ts" generics="T extends 'single' | 'multiple'">
	import { Accordion, type AccordionOptions } from "@ui-sdk/svelte/accordion";
	import { cn, type WithElementRef } from "#lib/utils.js";
	import type { HTMLAttributes } from "svelte/elements";
	import { bindRef } from "../popover/parts.js";

	type Value = T extends "multiple" ? string[] : string;
	type Props = WithElementRef<HTMLAttributes<HTMLDivElement>> &
		Omit<AccordionOptions, "multiple" | "value" | "onValueChange"> & {
			type: T;
			value?: Value;
			onValueChange?: (value: Value) => void;
		};

	let {
		ref = $bindable(null),
		type,
		value = $bindable(),
		onValueChange,
		class: className,
		...restProps
	}: Props = $props();

	// Folio's single accordion uses an empty string for a collapsed group.
	function expand(selection?: string | string[]) {
		return typeof selection === "string" ? (selection ? [selection] : []) : selection;
	}
	const expanded = $derived(expand(value));

	function update(items: string[]) {
		value = (type === "multiple" ? items : (items[0] ?? "")) as Value;
		onValueChange?.(value);
	}
</script>

<Accordion
	{@attach bindRef(node => ref = node)}
	multiple={type === "multiple"}
	value={expanded}
	onValueChange={update}
	class={cn("flex w-full flex-col", className)}
	{...restProps}
/>
