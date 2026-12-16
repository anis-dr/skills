<script lang="ts">
	import { Checkbox, CheckboxIndicator, type CheckedState } from "@ui-sdk/svelte/checkbox";
	import CheckIcon from "@lucide/svelte/icons/check";
	import MinusIcon from "@lucide/svelte/icons/minus";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		onCheckedChange,
		onIndeterminateChange,
		readonly,
		disabled,
		class: className,
		...restProps
	}: WithElementRef<WithoutChildren<HTMLButtonAttributes>, HTMLButtonElement> & {
		checked?: boolean;
		indeterminate?: boolean;
		onCheckedChange?: (checked: boolean) => void;
		onIndeterminateChange?: (indeterminate: boolean) => void;
		readonly?: boolean | null;
		required?: boolean;
		name?: string;
		form?: string;
		value?: string;
	} = $props();

	function change(next: CheckedState) {
		if (indeterminate !== (next === "indeterminate")) {
			indeterminate = next === "indeterminate";
			onIndeterminateChange?.(indeterminate);
		}
		if (next !== "indeterminate" && checked !== next) {
			checked = next;
			onCheckedChange?.(next);
		}
	}
</script>

<Checkbox
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:checked={() => indeterminate ? "indeterminate" : checked, change}
	readOnly={!!readonly}
	disabled={!!disabled}
	class={cn(
		"control-focus peer relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-foreground/30 bg-card shadow-control after:absolute after:-inset-1.5 motion-safe:transition-colors",
		"enabled:data-unchecked:hover:border-foreground/50 data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-45",
		className
	)}
	{...restProps}
>
	<CheckboxIndicator class="grid place-items-center text-primary-foreground motion-safe:transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0 [&>svg]:size-3 [&>svg]:stroke-[2.75]">
		{#if indeterminate}<MinusIcon aria-hidden="true" />{:else}<CheckIcon aria-hidden="true" />{/if}
	</CheckboxIndicator>
</Checkbox>
