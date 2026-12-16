<script lang="ts">
  import Download from "@lucide/svelte/icons/download";
  import { buttonVariants } from "$ui/button";
  import { Segmented } from "$ui/segmented";
  import { Toolbar, ToolbarButton } from "$ui/toolbar";

  const inks = [
    { value: "cobalt", label: "Cobalt", dark: "#18399d", bright: "#fb5631", paper: "#fff4d6" },
    { value: "pine", label: "Pine", dark: "#104b41", bright: "#ef9d15", paper: "#f7f5df" },
    { value: "plum", label: "Plum", dark: "#47235c", bright: "#f96a89", paper: "#fff1eb" },
  ];
  let choice = $state("cobalt");
  const ink = $derived(inks.find(pair => pair.value === choice)!);
  let poster: SVGSVGElement;

  function save() {
    const svg = new XMLSerializer().serializeToString(poster);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "high-tide-" + choice + ".svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
</script>

<div class="studio">
  <div class="proof">
    <svg bind:this={poster} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" width="600" height="360"
      font-family="Helvetica Neue, Arial, sans-serif" fill={ink.dark} role="img" aria-label="High Tide concert poster with a setting sun over waves">
      <rect width="600" height="360" fill={ink.paper}/>
      <circle cx="430" cy="174" r="116" fill={ink.bright}/>
      <g font-weight="700" font-size="14" letter-spacing="1.8">
        <text x="28" y="34">HARBOUR STAGE</text>
        <text x="572" y="34" text-anchor="end">22 AUG</text>
      </g>
      <g font-size="108" font-weight="900" letter-spacing="-7">
        <text x="21" y="120">High</text>
        <text x="21" y="222">Tide</text>
      </g>
      <path d="M268 173q10 0 19 8q6-14 24-17q-16 7-22 25q-10-11-21-16M288 144q9 2 13 6q3-9 16-11q-10 5-15 16q-6-7-14-11"/>
      {#each Array(14) as _, i}
        {@const y = 237 + i * 9}
        {@const lift = 44 - i * 2}
        <path fill="none" stroke={ink.dark} stroke-width={4 + i * .38}
          d={"M-10 " + (y + 6) + " Q68 " + (y - 4) + " 143 " + y + " T300 " + (y - 8) +
            " Q362 " + (y - lift) + " 439 " + (y - 10) + " T610 " + (y - 34)}/>
      {/each}
      <path d="M0 326 Q75 310 150 324 T300 309 Q372 290 450 308 T600 280 V360 H0Z"/>
      <text x="28" y="341" fill={ink.paper} font-size="14" font-weight="700" letter-spacing="2">PIER 04</text>
      <text x="572" y="341" text-anchor="end" fill={ink.paper} font-size="14" font-weight="700" letter-spacing="2">DOORS 7 PM</text>
    </svg>
  </div>
  <div class="tools">
    <Toolbar label="Poster tools">
      <Segmented options={inks} bind:value={choice} label="Ink pair"/>
      {#snippet end()}
        <ToolbarButton class={buttonVariants({ size: "sm" })} onclick={save}><Download/>Save SVG</ToolbarButton>
      {/snippet}
    </Toolbar>
  </div>
</div>

<style>
  .studio { border-radius: var(--radius); border: 1px solid var(--line); overflow: hidden; background: var(--paper); }
  .proof {
    display: grid; place-items: center; padding: clamp(20px, 5vw, 46px) var(--panel-inset);
    background: repeating-linear-gradient(125deg, transparent 0 3px, rgb(0 0 0 / .025) 3px 4px), light-dark(#e5e0d5, #36342f);
  }
  .proof svg { width: min(100%, 480px); height: auto; transform: rotate(-2deg); box-shadow: 0 1px 2px #17130838, 0 12px 20px -6px #201a0e4f; }
  .tools { padding: 12px var(--panel-inset); }
  @media (prefers-reduced-motion: no-preference) { .proof :is(svg, rect, path, circle, text) { transition: fill var(--dur-medium), stroke var(--dur-medium); } }
  @media (max-width: 440px) {
    .tools { padding-inline: 12px; }
    .tools :global([data-slot="segmented-control-item"]) { padding-inline: 6px; }
  }
  @media (scripting: none), print { .tools { display: none; } }
</style>
