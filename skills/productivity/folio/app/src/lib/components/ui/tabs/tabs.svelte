<script lang="ts">
	import { Tabs as TabsPrimitive } from "bits-ui";
	import { cn } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		value = $bindable(""),
		class: className,
		...restProps
	}: TabsPrimitive.RootProps = $props();

	// Each trigger owns its resting position, including at first paint and after a resize.
	// Only the indicator moves. A second selection picks up from the current position.
	let previous: HTMLElement | null = null;
	let motion: Animation | undefined;
	$effect(() => {
		const next = ref?.querySelector<HTMLElement>(
			`[data-slot="tabs-trigger"][data-value="${CSS.escape(value)}"] > [data-slot="tabs-indicator"]`
		) ?? null;
		const from = previous;
		previous = next;
		if (!from?.isConnected || !next || from === next || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const a = from.getBoundingClientRect();
		motion?.cancel();
		const b = next.getBoundingClientRect();
		if (!b.width || !b.height || !a.width || !a.height) return;
		const x = a.left + a.width / 2 - b.left - b.width / 2;
		const y = a.top + a.height / 2 - b.top - b.height / 2;
		motion = next.animate(
			[{ transform: `translate(${x}px, ${y}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: "none" }],
			{ duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
		);
	});
</script>

<TabsPrimitive.Root
	bind:ref
	bind:value
	data-slot="tabs"
	class={cn("group/tabs flex max-w-full gap-3 data-horizontal:min-w-0 data-horizontal:flex-col data-vertical:shrink-0", className)}
	{...restProps}
/>
