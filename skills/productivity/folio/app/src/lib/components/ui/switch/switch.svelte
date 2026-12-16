<script lang="ts">
	import { Switch, SwitchThumb } from "@ui-sdk/svelte/switch";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		onCheckedChange,
		disabled,
		size = "default",
		...restProps
	}: WithElementRef<WithoutChildren<HTMLButtonAttributes>, HTMLButtonElement> & {
		checked?: boolean;
		onCheckedChange?: (checked: boolean) => void;
		required?: boolean;
		name?: string;
		form?: string;
		value?: string;
		size?: "sm" | "default";
	} = $props();
</script>

<Switch
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:checked={() => checked, next => { checked = next; onCheckedChange?.(next); }}
	disabled={!!disabled}
	data-size={size}
	class={cn(
		"control-focus group/switch peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-foreground/25 p-0.5 shadow-inner enabled:data-unchecked:hover:bg-foreground/35 data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-45 motion-safe:transition-colors",
		"data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-4 data-[size=sm]:w-[26px] after:absolute after:-inset-1.5",
		className
	)}
	{...restProps}
>
	<SwitchThumb
		class="pointer-events-none block size-3.5 rounded-full bg-knob shadow-knob motion-safe:transition-transform motion-safe:duration-200
			data-checked:translate-x-3.5 rtl:data-checked:-translate-x-3.5 group-data-[size=sm]/switch:size-3 group-data-[size=sm]/switch:data-checked:translate-x-2.5 rtl:group-data-[size=sm]/switch:data-checked:-translate-x-2.5"
	/>
</Switch>
