<script lang="ts">
  import { ArchitectureDiagram } from "$ui/architecture-diagram";
  import { Segmented } from "$ui/segmented";
  import diagram from "./export-path.d2";

  let { encode }: { encode: number } = $props();
  let path = $state("new");
  const saved = $derived(path === "saved");
  const details = $derived({
    api: saved ? "A saved export matches the image, width and preset." : "The API can’t find a match for this size and preset.",
    queue: "Only new exports wait here for a worker.",
    worker: "For a new export, the worker loads the original and preset in parallel before encoding.",
    file: "The editor opens the preview using a link to the stored file.",
    "api -> queue": "The API queues a new export for the requested size.",
    "queue -> worker": "A worker claims the job and loads the original image and preset.",
    "worker -> file": "The worker saves the export. The editor can now open the preview.",
    "api -> file": "The API returns the existing link. No job enters the queue.",
  });
</script>

<div class="path">
  <ArchitectureDiagram {diagram} {details} label="Image export"
    route={saved ? ["api", "file"] : ["api", "queue", "worker", "file"]}
    values={{ worker: saved ? "Skipped" : "Encode " + encode + " ms" }}>
    {#snippet controls()}
      <Segmented label="File availability" options={[{value: "new", label: "New"}, {value: "saved", label: "Saved"}]} bind:value={path}/>
    {/snippet}
  </ArchitectureDiagram>
</div>

<style>
  .path { --diagram-width: 218px; }
  .path :global(figure.diagram) { padding-block: 10px; }
</style>
