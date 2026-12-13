# Product demos and visual stories

[Open the offline examples](../assets/cookbook/storytelling.html) or read the [page source](../assets/cookbook/storytelling.svx). The guide and island are fictional. Pick the interaction that lets a reader check one claim. A short announcement usually needs only one.

Write the interaction in a Svelte 5 component beside the document. Import it from the page’s `.svx` script. Image slots accept Svelte snippets, so a figure can use a real screenshot or a custom drawing. For a local image, import the file with `?inline` and give the image its intrinsic dimensions so the page reserves space before it loads.

```svelte
<script lang="ts">
  import { BeforeAfter } from "$ui/before-after";
  import original from "./original.webp?inline";
  import revised from "./revised.webp?inline";
</script>

<BeforeAfter labels={["Original", "Restored"]} label="Reveal the restored scan">
  {#snippet before()}<img src={original} width="1200" height="800" alt="Unedited scan" />{/snippet}
  {#snippet after()}<img src={revised} width="1200" height="800" alt="Scan after dust removal" />{/snippet}
</BeforeAfter>
```

## Choose a pattern

### Compare the same view

[BeforeAfter](../app/src/lib/components/ui/before-after/before-after.svelte) · [Working example](../assets/cookbook/StoryCompare.svelte)

Use `$ui/before-after` when both views share a crop and scale. The `after` snippet sets the height. The `before` snippet covers the left portion. Pass two short `labels` and set `bind:value` to the percentage visible on the left, from 0 to 100. Start where the change is obvious. For two different layouts use `$ui/compare`.

When two people see the same event at different times, use [synchronized views](product.md). Let a barista finish a drink while the pickup board is offline. Reconnect the board to reveal the change.

### Reveal a detail

[AnnotatedScreenshot](../app/src/lib/components/ui/annotated-screenshot/annotated-screenshot.svelte) · [Working example](../assets/cookbook/StoryDetails.svelte)

Use `$ui/annotated-screenshot` with an `image` snippet and `points`. Each point has `x` and `y` in percentages from the top left, a `title` and a short `text`. Set `bind:active` to a zero-based index. The selected pin and the magnifier button toggle a lens. Set `zoom` to change its enlargement factor. Separate the pins at the narrowest width and keep them clear of the image edges. Use a drawing or image with sufficient resolution for the lens.

### Let readers try a feature

[FeaturePlayground](../app/src/lib/components/ui/feature-playground/feature-playground.svelte) · [Working example](../assets/cookbook/StoryRoute.svelte)

Use `$ui/feature-playground` for a small, reversible experiment. Provide a short `label`, an `initial` value, a `preview(value)` snippet and a `controls(value, change)` snippet. Pass a fresh value to `change` so Reset can restore the original. The optional `result(value)` snippet can show a consequence such as file size. Use `bind:value` when the surrounding story shares the selection. Keep simulated actions local and make their limits clear.

### Follow a sequence while reading

[ScrollStory](../app/src/lib/components/ui/scroll-story/scroll-story.svelte) · [Working example](../assets/cookbook/StoryScroll.svelte)

Use `$ui/scroll-story` with `label`, ordered `steps` containing `title` and `text`, and an `illustration(index)` snippet. The figure stays beside the text on wide screens and above it on phones. Observe `bind:active` for the zero-based passage index. Keep illustrations the same shape, short enough to leave room for the prose. Without scripts every passage follows its own illustration. Use a stepper if readers need precise control over playback.

### Inspect several images

[MediaGallery](../app/src/lib/components/ui/media-gallery/media-gallery.svelte) · [Working example](../assets/cookbook/StoryGallery.svelte)

Use `$ui/media-gallery` for a small collection with a shared aspect ratio. Pass a `label`, a nonempty `items` array of captions and a `media(index)` snippet. The arrows, horizontal swipe and enlarged view share the same zero-based `bind:active` selection. Zoom doubles the image width. Pan by dragging or scrolling. Without scripts the images and captions form a list. Keep the assets small enough to share in a single file.

### Show a layout change

[DevicePreview](../app/src/lib/components/ui/device-preview/device-preview.svelte) · [Working example](../assets/cookbook/StoryDevices.svelte)

Use `$ui/device-preview` with a short `title` and a `children(device)` snippet. The value is `"browser"` or `"phone"`. Set `bind:device` for an external selection or `phoneWidth` to adjust the default 320 px width. Design for the frame’s actual width with `@container preview`. Keep shared input state above both layouts. Both layouts run in the reader’s current browser.

## Adapt the examples

The map examples use [StoryMap.svelte](../assets/cookbook/StoryMap.svelte). The gallery and device preview use [StoryView.svelte](../assets/cookbook/StoryView.svelte). Replace those drawings with your own assets. Repeated snippets can appear more than once, especially in a magnifier or lightbox. For inline SVG definitions, create unique IDs with `$props.id()` in a child component. Keep buttons and forms outside image slots. Check the initial view and try both orientations on the smallest screen.
