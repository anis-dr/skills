# Make a print from a photograph

In the [postcard example](../assets/cookbook/studio.svx), the divider sets the height of the photograph. The greeting fills the remaining space. [Postcard.svelte](../assets/cookbook/Postcard.svelte) uses those same proportions for the preview and the 1,200 × 800 PNG.

## Choose the crop and paper

Keep the photo beside your component and import it with `?inline` so the page works offline. A crop uses pixels from the source image. Give the image a description and the control an action label.

```svelte
<script lang="ts">
  import { ImageCropper, cropImage, type ImageCrop } from "$ui/image-cropper";
  import { ColorPicker } from "$ui/color-picker";
  import photo from "./photo.webp?inline";

  let crop = $state<ImageCrop>();
  let paper = $state("#fae9c8");
</script>

<ImageCropper src={photo} alt="A cable car above a valley"
  label="Frame the cable car" aspectRatio={2} bind:crop/>
<ColorPicker label="Paper color" bind:value={paper}
  presets={[{ label: "Cream", value: "#fae9c8" }, { label: "Ink", value: "#14232c" }]}/>
```

The default crop box has four corner handles. Use `mode="frame"` to pan the photo under a fixed frame and pinch to zoom. The arrow keys move the crop. The plus and minus keys zoom in and out.

Once `crop` is set, call `await cropImage(photo, crop, { width: 1200 })` from a save action to get a PNG file. Pass the whole crop so the file keeps rotations and flips.

The picker reads a CSS color when the reader presses Enter or leaves the field. It writes hex values, including an alpha channel for translucent colors. The postcard uses the first seven characters to keep the paper opaque.

## Give the reader a divider

Import `Resizable`, `ResizablePanel` and `ResizableHandle` from `$ui/resizable`. Put a handle with a short `label` between the panels. Set each panel's `defaultSize` and `minSize` in percent. For a stack, set `orientation="vertical"` and give the group a height or aspect ratio. Drag the handle or focus it and press the arrow keys.

Bind `layout` to a list of percentages such as `[75, 25]`. The postcard multiplies the print height by `layout[0] / 100` and rounds once. Subtract that height from the total to get the second panel's height.

The cropper's `wrap(viewport)` snippet places `{@render viewport()}` inside the first panel. Its optional `actions()` snippet replaces Rotate and Flip with Reset.
