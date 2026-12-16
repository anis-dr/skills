<script lang="ts">
	import { PopoverClose } from "@ui-sdk/svelte/popover";
	import type { ComponentProps } from "svelte";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import { bindRef, type PartProps } from "./parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof PopoverClose>> = $props();
</script>

<PopoverClose
	{@attach bindRef(node => ref = node)}
	render={child}
	class={className ?? (child || restProps.render ? undefined : buttonVariants({ variant: "ghost", size: "sm" }))}
	{...restProps}
/>
