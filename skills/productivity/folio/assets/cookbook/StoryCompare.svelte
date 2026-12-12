<script lang="ts">
  import { BeforeAfter } from "$ui/before-after";
  import StoryMap from "./StoryMap.svelte";
</script>

<BeforeAfter labels={["Base map", "Ridge walk"]} label="Reveal the walking route" value={38}>
  {#snippet before()}<StoryMap route="plain" labels={false}/>{/snippet}
  {#snippet after()}<StoryMap labels={false}/>{/snippet}
</BeforeAfter>
