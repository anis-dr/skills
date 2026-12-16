<script lang="ts">
	import { providePortal, type PortalProps } from "./parts.js";

	let { children, ...options }: PortalProps = $props();
	providePortal(() => options);
</script>

{@render children?.()}
