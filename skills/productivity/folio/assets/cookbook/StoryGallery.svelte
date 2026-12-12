<script lang="ts">
  import { MediaGallery } from "$ui/media-gallery";
  import StoryView from "./StoryView.svelte";
</script>

<MediaGallery label="Island landmarks" items={["The morning boat", "Sea stacks from the ridge", "Seal Cove lighthouse"]}>
  {#snippet media(index)}<StoryView {index}/>{/snippet}
</MediaGallery>
