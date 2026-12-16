<script lang="ts">
  import {
    ColorPicker as Picker, ColorPickerArea, ColorPickerAreaThumb, ColorPickerInput,
    ColorPickerSlider, ColorPickerSliderThumb, ColorPickerSwatch, ColorPickerSwatches,
    ColorPickerSwatchItem, type ColorPickerOptions,
  } from "@ui-sdk/svelte/color-picker";

  let { label, value = $bindable(), presets = [], ...options }: Pick<ColorPickerOptions,
    "value" | "defaultValue" | "name" | "disabled" | "onValueChange" | "onValueCommit"
  > & {
    label: string;
    presets?: readonly { label: string; value: string }[];
  } = $props();

  const id = $props.id();
  const thumb = "size-4 -translate-1/2 rounded-full border-2 border-white bg-(--color-picker-color) shadow-knob ring-1 ring-black/35 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card rtl:translate-x-1/2";
</script>

<Picker aria-label={label} bind:value format="hex" {...options}
  class="flex min-w-0 flex-col gap-4 text-sm data-disabled:opacity-50">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <label for={id} class="font-medium">{label}</label>
    <div class="relative flex items-center">
      <ColorPickerSwatch class="pointer-events-none absolute start-2 size-4 rounded-sm bg-(--color-picker-color) ring-1 ring-inset ring-black/15"/>
      <ColorPickerInput {id} aria-label={label} spellcheck={false}
        class="control-field h-9 w-36 ps-8 pe-2 font-mono text-base md:text-sm"/>
    </div>
  </div>
  <ColorPickerArea class="h-28 cursor-crosshair rounded-control [background:var(--color-area-background)] ring-1 ring-edge ring-inset">
    <ColorPickerAreaThumb class={thumb}/>
  </ColorPickerArea>
  <ColorPickerSlider channel="hue"
    class="h-3 cursor-pointer rounded-full [background:var(--color-slider-background)] ring-1 ring-edge ring-inset before:absolute before:-inset-y-2 before:inset-x-0">
    <ColorPickerSliderThumb class={thumb + " top-1/2"}/>
  </ColorPickerSlider>
  {#if presets.length}
    <ColorPickerSwatches aria-label={label + " presets"} class="flex flex-wrap gap-2">
      {#each presets as preset (preset.value)}
        <ColorPickerSwatchItem value={preset.value} aria-label={preset.label}
          class="size-8 cursor-pointer rounded-full bg-(--color-picker-color) ring-1 ring-foreground/20 ring-inset outline-offset-2 data-selected:outline-2 data-selected:outline-foreground focus-visible:outline-2 focus-visible:outline-ring"/>
      {/each}
    </ColorPickerSwatches>
  {/if}
</Picker>
