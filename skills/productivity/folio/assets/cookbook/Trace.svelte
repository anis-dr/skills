<script lang="ts">
  import { ExpandableTable } from "$ui/expandable-table";
  import { Frame } from "$ui/frame";
  import { Inspector } from "$ui/inspector";
  import { Timeline } from "$ui/timeline";

  const events = [
    { ms: 0, label: "Export requested", phase: "Request", note: "The editor queued a PDF export with the selected inks." },
    { ms: 24, label: "Job accepted", phase: "Dispatch", note: "The worker received the job and requested all three files at once." },
    { ms: 624, label: "Artwork ready", phase: "Downloads", note: "The last 504 ms went to the typeface alone. The texture and logo had already arrived." },
    { ms: 680, label: "PDF ready", phase: "Rendering", note: "The renderer placed the lettering and waves, then wrote the finished PDF." },
  ].map(event => ({ ...event, time: event.ms + " ms" }));
  const assets = [
    { name: "Typeface", size: 147, wait: 546, transfer: 54, source: "Origin" },
    { name: "Logo", size: 12, wait: 8, transfer: 4, source: "Edge cache" },
    { name: "Texture", size: 328, wait: 20, transfer: 76, source: "Edge cache" },
  ];
  let selected = $state(2);
  const current = $derived(events[selected]);
  const elapsed = $derived(current.ms - (events[selected - 1]?.ms ?? 0));
  const total = events[events.length - 1].ms;
  let expanded = $state<string | null>("Typeface");
</script>

<Frame label="Poster export trace">
  <div class="trace">
    <Timeline {events} bind:value={selected} label="Export events"/>
    <div class="inspection">
      <Inspector title={current.phase} value={elapsed + " ms"}>
        <div class="duration">
          <span style:left={(current.ms - elapsed) / total * 100 + "%"} style:width={elapsed / total * 100 + "%"}></span>
        </div>
        {current.note}
      </Inspector>
    </div>
  </div>
</Frame>

<div class="downloads">
  <Frame inset={false}>
    <ExpandableTable rows={assets} label="Asset fetches" key={row => row.name} bind:expanded
      columns={[
        { label: "File", value: row => row.name },
        { label: "Size", numeric: true, value: row => row.size + " KB" },
        { label: "Time", numeric: true, value: row => row.wait + row.transfer + " ms" },
      ]}>
      {#snippet detail(row)}
        <div class="breakdown">
          <div class="bar">
            <span class="wait" style:width={row.wait / 600 * 100 + "%"}></span>
            <span class="transfer" style:width={row.transfer / 600 * 100 + "%"}></span>
          </div>
          <span>{row.source}</span>
          <span>Wait {row.wait} ms</span>
          <span>Transfer {row.transfer} ms</span>
        </div>
      {/snippet}
    </ExpandableTable>
  </Frame>
</div>

<style>
  .trace { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 18px; }
  .inspection { padding: 16px; background: var(--code-bg); border-radius: 9px; min-height: 150px; }
  @container (max-width: 560px) {
    .trace { grid-template-columns: 1fr; gap: 10px; }
    .inspection { min-height: 140px; }
  }
  .duration { position: relative; height: 6px; border-radius: 3px; margin: 12px 0; background: var(--tint); }
  .duration span { position: absolute; height: 100%; min-width: 2px; border-radius: inherit; background: var(--blue); }
  @media (prefers-reduced-motion: no-preference) {
    .duration span { transition: left var(--dur-medium) var(--ease-out), width var(--dur-medium) var(--ease-out); }
  }
  .downloads { margin-top: 14px; }
  .breakdown { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; font-size: var(--text-caption); }
  .bar { display: flex; width: 100%; height: 7px; background: var(--tint); border-radius: 3px; overflow: hidden; }
  .wait { background: var(--amber); }
  .transfer { background: var(--blue); }
</style>
