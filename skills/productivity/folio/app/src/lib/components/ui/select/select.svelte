<script module lang="ts">
	import { createContext } from "svelte";

	// Folio accepts preventScroll on Content, while the SDK sets modal on the root.
	export const [getSelectOptions, setSelectOptions] = createContext<{
		preventScroll: boolean;
		readonly placeholder?: string;
	}>();
</script>

<script lang="ts" generics="T extends 'single' | 'multiple'">
	import { Select } from "@ui-sdk/svelte/select";
	import type { ComponentProps } from "svelte";

	type Value = T extends "multiple" ? string[] : string;
	type Props = Omit<ComponentProps<typeof Select<string, boolean>>, "multiple" | "value" | "onValueChange"> & {
		type: T;
		value?: Value;
		onValueChange?: (value: Value) => void;
		autocomplete?: string;
	};

	let {
		open = $bindable(),
		value = $bindable(),
		type,
		onValueChange,
		autocomplete,
		loop = false,
		...restProps
	}: Props = $props();

	const options = $state({
		preventScroll: true,
		get placeholder() { return restProps.placeholder; },
	});
	setSelectOptions(options);

	function update(next: string | string[] | null) {
		// An empty string is a real choice in the icon catalog.
		value = (next ?? "") as Value;
		onValueChange?.(value);
	}
</script>

<Select
	bind:open
	{value}
	onValueChange={update}
	multiple={type === "multiple"}
	modal={options.preventScroll ? true : "pointer"}
	autoComplete={autocomplete}
	{loop}
	{...restProps}
/>
