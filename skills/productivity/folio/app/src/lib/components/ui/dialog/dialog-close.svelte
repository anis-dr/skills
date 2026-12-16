<script lang="ts">
	import { DialogClose } from "@ui-sdk/svelte/dialog";
	import type { ComponentProps } from "svelte";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof DialogClose>> = $props();
</script>

<DialogClose
	{@attach bindRef(node => ref = node)}
	render={child}
	class={className ?? (child || restProps.render ? undefined : buttonVariants({ variant: "ghost", size: "sm" }))}
	{...restProps}
/>
