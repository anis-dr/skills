<script lang="ts">
	import { DialogTrigger } from "@ui-sdk/svelte/dialog";
	import type { ComponentProps } from "svelte";
	import { buttonVariants } from "#lib/components/ui/button/index.js";
	import { bindRef, type PartProps } from "../popover/parts.js";

	let {
		ref = $bindable(null),
		class: className,
		child,
		...restProps
	}: PartProps<ComponentProps<typeof DialogTrigger>> = $props();
</script>

<DialogTrigger
	{@attach bindRef(node => ref = node)}
	render={child}
	class={className ?? (child || restProps.render ? undefined : buttonVariants({ variant: "outline", size: "sm" }))}
	{...restProps}
/>
