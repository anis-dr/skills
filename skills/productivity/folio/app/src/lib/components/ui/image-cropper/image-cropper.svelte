<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    ImageCropper as Cropper, ImageCropperViewport, ImageCropperImage, ImageCropperSelection,
    ImageCropperHandle, ImageCropperGrid, ImageCropperZoom, ImageCropperRotate, ImageCropperFlip,
    type ImageCropperOptions,
  } from "@ui-sdk/svelte/image-cropper";
  import RotateCw from "@lucide/svelte/icons/rotate-cw";
  import FlipHorizontal from "@lucide/svelte/icons/flip-horizontal";
  import { buttonVariants } from "../button";

  let {
    src, alt, label, crop = $bindable(), aspectRatio, mode = "box", wrap, actions, ...options
  }: Pick<ImageCropperOptions, "crop" | "mode" | "aspectRatio" | "minWidth" | "minHeight" | "maxZoom" |
      "disabled" | "controller" | "onCropChange" | "onCropCommit"> & {
      src: string;
      alt: string;
      label: string;
      wrap?: Snippet<[Snippet]>;
      actions?: Snippet;
    } = $props();

  const ratio = $derived(aspectRatio ?? (mode === "frame" ? 1 : undefined));
  const corners = ["nw", "ne", "se", "sw"] as const;
  const action = buttonVariants({ variant: "outline", size: "icon-lg" });
</script>

<Cropper aria-label={label} {src} bind:crop {mode} aspectRatio={ratio} {...options}
  class="flex w-full min-w-0 flex-col gap-3 data-disabled:opacity-50">
  {#snippet children(state)}
    {#snippet viewport()}
      <ImageCropperViewport class="w-full bg-muted data-[mode=box]:max-h-[65svh]"
        style={"aspect-ratio:" + (mode === "frame" ? ratio : "var(--image-cropper-aspect-ratio, 3 / 2)")}>
        <ImageCropperImage {alt} class="size-full object-cover"/>
        <ImageCropperSelection aria-label={label}
          class="data-[mode=box]:shadow-[0_0_0_100vmax_rgb(0_0_0/0.48)] data-[mode=box]:outline-1 outline-white focus-visible:-outline-offset-4 focus-visible:outline-3">
          <ImageCropperGrid class="invisible data-dragging:visible before:absolute before:inset-y-0 before:inset-x-1/3 before:border-x before:border-white/60 after:absolute after:inset-x-0 after:inset-y-1/3 after:border-y after:border-white/60"/>
        </ImageCropperSelection>
        {#if mode === "box"}
          {#each corners as position}
            <ImageCropperHandle {position}
              class="size-7 -translate-1/2 rounded-full outline-none after:absolute after:inset-2 after:rounded-full after:bg-white after:shadow-knob focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"/>
          {/each}
        {/if}
      </ImageCropperViewport>
    {/snippet}

    {#if wrap}
      {@render wrap(viewport)}
    {:else}
      {@render viewport()}
    {/if}
    {#if state.error}
      <span role="alert" class="text-sm text-danger">The photo couldn’t load.</span>
    {:else}
      <div class="flex items-center gap-2 text-sm">
        <span>Zoom</span>
        <ImageCropperZoom class="control-focus h-9 min-w-0 flex-1 cursor-pointer accent-foreground"/>
        <span class="w-12 text-center tabular-nums">{Math.round(state.zoom * 100)}%</span>
        {#if actions}
          {@render actions()}
        {:else}
          <ImageCropperRotate aria-label="Rotate clockwise" title="Rotate clockwise" class={action}>
            <RotateCw aria-hidden="true"/>
          </ImageCropperRotate>
          <ImageCropperFlip aria-label="Flip horizontally" title="Flip horizontally" class={action}>
            <FlipHorizontal aria-hidden="true"/>
          </ImageCropperFlip>
        {/if}
      </div>
    {/if}
  {/snippet}
</Cropper>
