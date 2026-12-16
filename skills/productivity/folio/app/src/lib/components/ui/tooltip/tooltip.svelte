<script lang="ts">
	import { Tooltip } from "@ui-sdk/svelte/tooltip";
	import type { ComponentProps } from "svelte";
	import { getTooltipDefaults, setHoverable, type TooltipDefaults } from "./tooltip-provider.svelte";

	const provider = getTooltipDefaults();
	const defaults = $derived(provider?.());

	let {
		open = $bindable(),
		delayDuration = defaults?.delayDuration ?? 0,
		disabled = defaults?.disabled,
		disableCloseOnTriggerClick = defaults?.disableCloseOnTriggerClick,
		disableHoverableContent = defaults?.disableHoverableContent,
		...restProps
	}: ComponentProps<typeof Tooltip> & TooltipDefaults = $props();

	setHoverable(() => !disableHoverableContent);
</script>

<Tooltip
	bind:open
	{disabled}
	delay={delayDuration}
	closeOnPress={!disableCloseOnTriggerClick}
	{...restProps}
/>
