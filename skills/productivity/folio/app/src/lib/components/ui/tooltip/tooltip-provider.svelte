<script module lang="ts">
	import { createContext, getContext, setContext, type Snippet } from "svelte";

	export type TooltipDefaults = {
		delayDuration?: number;
		disabled?: boolean;
		disableCloseOnTriggerClick?: boolean;
		disableHoverableContent?: boolean;
	};

	export const [getHoverable, setHoverable] = createContext<() => boolean>();

	const key = Symbol("folio-tooltip");
	export function getTooltipDefaults() {
		return getContext<(() => TooltipDefaults) | undefined>(key);
	}
</script>

<script lang="ts">
	let { children, ...defaults }: TooltipDefaults & { children?: Snippet } = $props();
	setContext(key, () => defaults);
</script>

{@render children?.()}
