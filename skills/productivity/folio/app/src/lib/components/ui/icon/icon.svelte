<script lang="ts">
  import type { IconArt } from "./types";

  let { icon, size = 24, label, class: className }: {
    icon: IconArt;
    size?: number;
    label?: string;
    class?: string;
  } = $props();

  // Keep each SVG in an image context. Gradient IDs and styles cannot leak into the page.
  const url = (svg: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
</script>

<span data-slot="icon" class={className} style:width={size + "px"} style:height={size + "px"}
  role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : "true"}>
  {#if icon.mask}
    <span class="mask" style:mask-image={'url("' + url(icon.light) + '")'}></span>
  {:else}
    <img class:folio-light={!!icon.dark} src={url(icon.light)} alt="" />
    {#if icon.dark}<img class="folio-dark" src={url(icon.dark)} alt="" />{/if}
  {/if}
</span>

<style>
  [data-slot="icon"] { display: inline-grid; flex: none; vertical-align: middle; }
  img, .mask { grid-area: 1 / 1; width: 100%; height: 100%; object-fit: contain; }
  .mask { background: currentColor; mask-repeat: no-repeat; mask-position: center; mask-size: contain; }
</style>
