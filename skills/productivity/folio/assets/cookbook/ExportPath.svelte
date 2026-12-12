<script lang="ts">
  import { ArchitectureDiagram } from "$ui/architecture-diagram";
  import { Segmented } from "$ui/segmented";

  const nodes = [
    { id: "editor", label: "Editor", row: 0, col: 0, detail: "Sends the image ID, size and preset." },
    { id: "api", label: "API", row: 0, col: 1, detail: "Looks for a file with those exact settings." },
    { id: "queue", label: "Queue", row: 0, col: 2, detail: "Holds new exports until a worker is free." },
    { id: "worker", label: "Worker", row: 1, col: 2, detail: "Fetches the source and preset, then encodes the image." },
    { id: "store", label: "Storage", row: 1, col: 1, detail: "Keeps a copy of each finished export." },
    { id: "preview", label: "Preview", row: 1, col: 0, detail: "Displays the stored file to the editor." },
  ];
  const edges = [
    { from: "editor", to: "api", label: "Request an image at the chosen size." },
    { from: "api", to: "queue", label: "No matching file exists. Submit a new job." },
    { from: "queue", to: "worker", label: "Assign the queued job to a free worker." },
    { from: "worker", to: "store", label: "Write the completed image." },
    { from: "store", to: "preview", label: "Serve the stored file." },
    { from: "api", to: "store", label: "Use the existing file and skip the queue.", dashed: true },
  ];
  let path = $state("new");
  const route = $derived(path === "new" ? ["editor", "api", "queue", "worker", "store", "preview"] : ["editor", "api", "store", "preview"]);
</script>

{#key path}
  <ArchitectureDiagram {nodes} {edges} {route}>
    {#snippet controls()}
      <Segmented label="File availability" options={[{value: "new", label: "New"}, {value: "saved", label: "Saved"}]} bind:value={path}/>
    {/snippet}
  </ArchitectureDiagram>
{/key}
