<script lang="ts">
  import { ScrollStory } from "$ui/scroll-story";
  import StoryMap from "./StoryMap.svelte";

  const steps = [
    { title: "Leave the pier", text: "Cross the village road by the last row of cottages. Turn inland at the fork and follow the trail to the first bend.", view: "95 109 370 310" },
    { title: "Cross the ridge", text: "The path zigzags through the trees. Stay on the high side of the fork until the coast comes back into view.", view: "230 0 370 310" },
    { title: "Find the tower", text: "Descend toward the striped lighthouse. The road below it curves west along the edge of Seal Cove.", view: "420 78 370 310" },
  ];
</script>

<ScrollStory {steps} label="Directions to the lighthouse">
  {#snippet illustration(index)}
    <div class="section"><StoryMap section={index} view={steps[index].view} labels={false}/></div>
  {/snippet}
</ScrollStory>

<style>
  .section { width: min(100%, 100svh); margin: auto; overflow: hidden; border-radius: var(--radius); }
  @media (max-width: 630px) { .section { width: min(100%, 53svh); } }
</style>
