<script lang="ts" module>
	import { type VariantProps, tv } from "tailwind-variants";

	export const badgeVariants = tv({
		base: "control-focus group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[5px] border border-transparent px-1.5 py-0.5 text-xs leading-tight font-medium tabular-nums no-underline transition-colors [&>svg]:pointer-events-none [&>svg]:size-3",
		variants: {
			variant: {
				default: "border-edge text-ink-2 [a&]:hover:bg-muted",
				primary: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
				"success-light": "bg-success-bg text-success",
				"warning-light": "bg-warning-bg text-warning",
				"info-light": "bg-house-blue-bg text-primary",
				"destructive-light": "bg-danger-bg text-danger",
				secondary: "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/80",
				destructive: "bg-danger-bg text-danger [a&]:hover:bg-danger/15",
				outline: "border-border text-foreground [a&]:hover:bg-muted [a&]:hover:text-muted-foreground",
				ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
				link: "text-primary underline-offset-4 hover:underline",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	});

	export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
</script>

<script lang="ts">
	import { cn, type WithElementRef } from "#lib/utils.js";
	import type { HTMLAnchorAttributes } from "svelte/elements";

	let {
		ref = $bindable(null),
		href,
		class: className,
		variant = "default",
		children,
		...restProps
	}: WithElementRef<HTMLAnchorAttributes> & {
		variant?: BadgeVariant;
	} = $props();
</script>

<svelte:element
	this={href ? "a" : "span"}
	bind:this={ref}
	data-slot="badge"
	{href}
	class={cn(badgeVariants({ variant }), className)}
	{...restProps}
>
	{@render children?.()}
</svelte:element>
