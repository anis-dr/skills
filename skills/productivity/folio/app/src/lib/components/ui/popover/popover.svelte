<script lang="ts">
	import { Popover } from "@ui-sdk/svelte/popover";
	import type { ComponentProps } from "svelte";

	let { open = $bindable(), ...restProps }: ComponentProps<typeof Popover> = $props();
</script>

<Popover bind:open {...restProps} />
