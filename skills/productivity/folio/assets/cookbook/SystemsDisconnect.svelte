<script lang="ts">
  import { Frame } from "$ui/frame";
  import { FailureInjection } from "$ui/failure-injection";
  import { LiveDataInspector } from "$ui/live-data-inspector";
  import { type Fault, disconnect } from "./SystemsBooking";

  let fault = $state<Fault>("reply");
  const sale = $derived(disconnect("Nia", fault));
</script>

<Frame label="Booking confirmation" class="confirmation">
  {#snippet header()}
    <FailureInjection label="Connection" options={[
      { value: "online", label: "Online" },
      { value: "request", label: "Lost request" },
      { value: "reply", label: "Lost reply" }
    ]} bind:value={fault}/>
  {/snippet}
  <div aria-live="polite">
    <LiveDataInspector rows={[
      { id: "phone", label: "Nia’s phone", value: sale.ticket ? "Ticket received" : "No reply" },
      { id: "server", label: "Server", value: sale.owner ? "12A booked for " + sale.owner : "12A available" }
    ]}/>
  </div>
</Frame>

<style>
  @container (max-width: 370px) {
    :global(.confirmation [data-slot="segmented-control-item"]) { padding-inline: 4px; }
  }
  @container (max-width: 300px) {
    :global(.confirmation [data-slot="segmented-control-item"]) { padding-inline: 3px; font-size: var(--text-caption); }
  }
  :global(.confirmation .records > :first-child) { border-top: 0; }
</style>
