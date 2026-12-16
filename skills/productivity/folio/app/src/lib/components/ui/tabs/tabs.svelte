<script lang="ts" module>
	import { createContext } from "svelte";

	export const [getTabsDisabled, setTabsDisabled] = createContext<() => boolean>();
</script>

<script lang="ts">
	import { Tabs } from "@ui-sdk/svelte/tabs";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		onValueChange,
		activationMode,
		disabled = false,
		class: className,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
		value?: string;
		onValueChange?: (value: string) => void;
		orientation?: "horizontal" | "vertical";
		activationMode?: "automatic" | "manual";
		loop?: boolean;
		disabled?: boolean;
	} = $props();

	setTabsDisabled(() => disabled);

	function select(next: string | null | undefined) {
		value = next ?? "";
		onValueChange?.(value);
	}
</script>

<Tabs
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:value={() => value, select}
	activation={activationMode}
	class={cn("group/tabs flex min-w-0 max-w-full gap-3 data-horizontal:flex-col data-vertical:shrink-0", className)}
	{...restProps}
/>
