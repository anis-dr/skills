<script lang="ts">
	import { providePortal, type PortalProps } from "../popover/parts.js";

	let { children, ...options }: PortalProps = $props();
	providePortal(() => options);
</script>

{@render children?.()}
