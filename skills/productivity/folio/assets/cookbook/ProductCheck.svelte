<script lang="ts">
  import { ImplementationWalkthrough } from "$ui/implementation-walkthrough";
  import { revisions, tickets } from "./ProductRules";
</script>

<ImplementationWalkthrough filename="ticket.js" {revisions}>
  {#snippet result(i)}
    <div class="cases">
      {#each tickets as ticket}
        {@const ready = revisions[i].ready(ticket.cups)}
        <div>
          {ticket.label}
          <span class:premature={ready !== ticket.expected}>
            {ready ? "Ready" : "Wait"}
          </span>
        </div>
      {/each}
    </div>
  {/snippet}
</ImplementationWalkthrough>

<style>
  .cases { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; color: var(--muted); font-size: var(--text-label); }
  .cases span { display: block; color: var(--ink); font-weight: 550; font-size: var(--text-small); }
  .cases .premature { color: var(--danger); }
</style>
