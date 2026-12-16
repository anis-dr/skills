<script lang="ts" generics="T extends 'single' | 'multiple'">
	import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/svelte/slider";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";

	type Value = T extends "multiple" ? number[] : number;
	let {
		ref = $bindable(null),
		type,
		value = $bindable(),
		onValueChange,
		onValueCommit,
		min, max, step = 1,
		orientation = "horizontal",
		autoSort = true,
		thumbPositioning = "contain",
		trackPadding = 0,
		thumbLabels,
		format,
		"aria-label": label,
		"aria-labelledby": labelledBy,
		"aria-describedby": describedBy,
		"aria-valuetext": valueText,
		class: className,
		...restProps
	}: WithElementRef<WithoutChildren<HTMLAttributes<HTMLDivElement>>, HTMLDivElement> & {
		type: T;
		value?: Value;
		onValueChange?: (value: Value) => void;
		onValueCommit?: (value: Value) => void;
		min?: number;
		max?: number;
		step?: number | number[];
		orientation?: "horizontal" | "vertical";
		autoSort?: boolean;
		thumbPositioning?: "exact" | "contain";
		trackPadding?: number;
		disabled?: boolean;
		thumbLabels?: string[];
		format?: (value: number) => string;
	} = $props();

	// For a discrete scale, the SDK moves between indices. Bindings, callbacks
	// and the range input's spoken value all use the original numbers.
	const ticks = $derived(Array.isArray(step)
		? [...new Set(step)].filter(n => n >= (min ?? -Infinity) && n <= (max ?? Infinity)).sort((a, b) => a - b)
		: []);
	function indexOf(n: number) {
		return ticks.reduce((best, tick, i) => Math.abs(tick - n) < Math.abs(ticks[best] - n) ? i : best, 0);
	}
	const start = $derived(ticks[0] ?? min ?? 0);
	const current = $derived(value === undefined || (Array.isArray(value) && !value.length)
		? (type === "multiple" ? [start] : start) : value);
	const position = $derived(!ticks.length ? current : Array.isArray(current) ? current.map(indexOf) : indexOf(current));

	// SDK thumbs stay ordered on screen. Keep an unsorted caller's original
	// array indices and labels together when they opt out of automatic sorting.
	const order = $derived(!autoSort && Array.isArray(position)
		? position.map((n, i) => ({ n, i })).sort((a, b) => a.n - b.n) : null);
	function fromPosition(next: number | number[]) {
		if (typeof next === "number") return (ticks[next] ?? next) as Value;
		const result: number[] = [];
		next.forEach((n, i) => { result[order?.[i].i ?? i] = ticks[n] ?? n; });
		return result as Value;
	}
	function change(next: number | number[]) {
		value = fromPosition(next);
		onValueChange?.(value);
	}
	function describe(n: number) {
		const number = ticks[n] ?? n;
		return valueText ?? format?.(number) ?? String(number);
	}
</script>

<Slider
	{@attach node => { ref = node; return () => { ref = null; }; }}
	bind:value={() => position, change}
	onValueCommit={next => onValueCommit?.(fromPosition(next))}
	min={ticks.length ? 0 : min}
	max={ticks.length ? ticks.length - 1 : max}
	step={typeof step === "number" ? step : 1}
	format={ticks.length || valueText || format ? describe : undefined}
	thumbAlignment={trackPadding || thumbPositioning === "exact" ? "center" : "edge"}
	{orientation}
	class={cn(
		"relative cursor-pointer select-none data-horizontal:h-6 data-horizontal:w-full data-horizontal:min-w-0 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-6 data-vertical:shrink-0 data-disabled:cursor-not-allowed data-disabled:opacity-45",
		className
	)}
	{...restProps}
>
	<SliderControl class="flex size-full items-center justify-center">
		<SliderTrack
			class="rounded-full bg-track data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
			style={trackPadding ? `${orientation === "horizontal" ? "width" : "height"}: ${100 - 2 * trackPadding}%` : undefined}
		>
			<SliderIndicator class="rounded-full bg-foreground" />
			{#each Array.isArray(position) ? position : [position] as _, index (index)}
				<SliderThumb
					{index}
					aria-label={thumbLabels?.[order?.[index].i ?? index] ?? (Array.isArray(position) && label ? `${label} ${index + 1}` : label)}
					aria-labelledby={labelledBy}
					aria-describedby={describedBy}
					class="size-3.5 rounded-full bg-knob shadow-knob ring-1 ring-foreground/10 after:absolute after:-inset-2
						has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-card
						motion-safe:transition-transform motion-safe:not-data-disabled:hover:scale-110 motion-safe:data-dragging:scale-115"
				/>
			{/each}
		</SliderTrack>
	</SliderControl>
</Slider>
