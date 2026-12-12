<script lang="ts">
	import { Switch as SwitchPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		checked = $bindable(false),
		size = "default",
		...restProps
	}: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
		size?: "sm" | "default";
	} = $props();
</script>

<SwitchPrimitive.Root
	bind:ref
	bind:checked
	data-slot="switch"
	data-size={size}
	class={cn(
		"control-focus group/switch peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-foreground/25 p-0.5 transition-colors data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-45",
		"data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-4 data-[size=sm]:w-[26px] after:absolute after:-inset-1.5",
		className
	)}
	{...restProps}
>
	<SwitchPrimitive.Thumb
		data-slot="switch-thumb"
		class={cn(
			"pointer-events-none block size-3.5 rounded-full bg-knob shadow-knob motion-safe:transition-transform motion-safe:duration-200",
			"data-checked:translate-x-3.5 rtl:data-checked:-translate-x-3.5 group-data-[size=sm]/switch:size-3 group-data-[size=sm]/switch:data-checked:translate-x-2.5 rtl:group-data-[size=sm]/switch:data-checked:-translate-x-2.5"
		)}
	/>
</SwitchPrimitive.Root>
