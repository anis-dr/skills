<script lang="ts">
	import { Slider as SliderPrimitive } from "bits-ui";
	import { cn, type WithoutChildrenOrChild } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(),
		orientation = "horizontal",
		class: className,
		...restProps
	}: WithoutChildrenOrChild<SliderPrimitive.RootProps> = $props();
</script>

<!--
Discriminated Unions + Destructing (required for bindable) do not
get along, so we shut typescript up by casting `value` to `never`.
-->
<SliderPrimitive.Root
	bind:ref
	bind:value={value as never}
	data-slot="slider"
	{orientation}
	class={cn(
		"relative flex touch-none select-none items-center data-horizontal:h-6 data-horizontal:w-full data-horizontal:min-w-0 data-vertical:shrink-0 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-6 data-vertical:flex-col data-disabled:opacity-45",
		"cursor-pointer data-disabled:cursor-default",
		className
	)}
	{...restProps}
>
	{#snippet children({ thumbItems })}
		<span
			data-slot="slider-track"
			data-orientation={orientation}
			class="relative grow overflow-hidden rounded-full bg-track data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
		>
			<SliderPrimitive.Range
				data-slot="slider-range"
				class="absolute bg-foreground select-none data-horizontal:h-full data-vertical:w-full"
			/>
		</span>
		{#each thumbItems as thumb (thumb.index)}
			<SliderPrimitive.Thumb
				data-slot="slider-thumb"
				index={thumb.index}
				class="control-focus relative block size-3.5 shrink-0 rounded-full bg-knob shadow-knob ring-1 ring-foreground/10 select-none after:absolute after:-inset-2 motion-safe:transition-transform motion-safe:hover:scale-110 motion-safe:data-active:scale-115"
			/>
		{/each}
	{/snippet}
</SliderPrimitive.Root>
