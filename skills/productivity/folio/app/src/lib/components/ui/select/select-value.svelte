<script lang="ts">
	import { SelectValue } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";
	import { getSelectOptions } from "./select.svelte";
	import { bindRef, type PartProps } from "../popover/parts.js";

	const options = getSelectOptions();
	let {
		ref = $bindable(null),
		placeholder = options.placeholder,
		child,
		children: content,
		...restProps
	}: PartProps<ComponentProps<typeof SelectValue>> = $props();
</script>

<SelectValue
	{@attach bindRef(node => ref = node)}
	render={child}
	{placeholder}
	{...restProps}
>
	{#snippet children(state)}
		{#if content}
			{@render content(state)}
		{:else}
			<!-- An empty string can have its own label or be the initial empty field. -->
			{state.label || placeholder || ""}
		{/if}
	{/snippet}
</SelectValue>
