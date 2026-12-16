<script lang="ts">
	import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/svelte/progress";
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef, type WithoutChildren } from "#lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<WithoutChildren<HTMLAttributes<HTMLDivElement>>, HTMLDivElement> & {
		value?: number | null;
		min?: number;
		max?: number;
	} = $props();
</script>

<Progress
	{@attach node => { ref = node; return () => { ref = null; }; }}
	class={cn("h-1.5 w-full overflow-hidden rounded-full bg-track", className)}
	{...restProps}
>
	<ProgressTrack class="size-full">
		<ProgressIndicator class="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-200 data-indeterminate:w-1/3 data-indeterminate:motion-safe:animate-pulse" />
	</ProgressTrack>
</Progress>
