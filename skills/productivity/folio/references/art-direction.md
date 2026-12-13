# Art direction

Decide what someone should recognize at a glance. The face of a watch, a disputed line in a patch and a concert heard underwater each suggest a different composition. If a sentence already gives the reader everything, leave the space below it empty.

Look for a visual idea in the subject itself. In [Night Swim](../assets/showcase/night-swim.svx), the waterline divides the title, the photograph and the music. Moving between the two mixes lets a listener imagine attending the concert. In [the panorama](../assets/showcase/Panorama.svelte), the cable runs through both cuts. Three handsome pictures of unrelated peaks would hide the very thing the reader wants to check.

Try another crop or type treatment before settling. Look at the opening with the title covered. Which detail still belongs to this piece? Then check whether the title and image strengthen each other at phone size. A plain page can get its character from the scale of a single quotation or the spacing of a score.

## Pick the medium for the detail that matters

| What the reader needs | How to show it |
|---|---|
| Identify a particular object or place | Use a photograph that preserves the distinguishing detail. Keep enough surroundings for scale. When texture matters, put a close crop beside the whole object. |
| Find a control | Crop a real screenshot to the action and one stable landmark, such as the toolbar or adjacent field. Check the crop at phone size. A single well-placed mark can replace a tour. |
| Understand a proposed product | Draw just the working part of the interface. Keep names, data and screen positions consistent across states. Label a mockup when readers might mistake it for a shipped screen. |
| See a relationship | Align the objects along the dimension that matters. In [the pixel diagram](../assets/showcase/eleven-pixels.md), the same dashed line marks the frame edge in both rows. The hatched cell crosses it. A reader can check the arithmetic by counting. |
| Recognize an occasion | Give the title, date or image enough scale to set the tone. Keep practical details like times, access and the address in live text where a returning visitor can find them. |

A drawing can simplify a mechanism. A visual analogy needs a specific correspondence. A queue of riders represents queued jobs well until a job splits or runs on two workers. Change the drawing where the analogy stops working.

Use supplied material or original illustrations. Preserve the distinction between a documentary image and an imagined one. Inline required assets so opening the file needs no network. A local Svelte import such as `import photo from "./quay.webp?inline"` embeds the image. Give it intrinsic dimensions. For an original diagram, [inline SVG or HTML](syntax.md#raw-html) works in plain Markdown.

## Compose around the subject

- **Type.** Try the actual title at phone width. Move the line break if it separates a number from its unit or leaves a stray word. A display face can give a short title its voice. Keep small labels plain. Align changing numbers with tabular figures.
- **Scale.** Give prose a comfortable measure. Let the horizon, timeline or code use more room when scale carries meaning. [Fold's stylesheet](../assets/showcase/fold.css) narrows the prose within a wider page. Bring the next paragraph back to the same edge as the last one.
- **Comparison.** Keep the crop, scale and landmarks fixed. A serial gallery hides the other images. The [contact sheet](../assets/showcase/ContactSheet.svelte) keeps all six frames visible. A small phone may need stacked views or a second crop to preserve the detail.
- **Color.** Decide what an accent means. A red circle picks a frame. Hatching identifies a pixel outside the frame even when hue is hard to see. Use the house tokens for the page and controls. A drawing can own its palette.
- **Space.** A poster, a photograph and a chat thread each have natural edges. Avoid wrapping them in another panel. Space can separate a note from a paragraph. Reserve rules for boundaries the reader needs to follow.
- **Motion.** Hold the viewpoint still when the subject moves. In [the island scene](../assets/showcase/Causeway.svelte), the reader can see the road vanish because the shore stays put. Keep a still when simultaneous inspection matters more than sequence.

## Look at the actual file

Check both themes and the narrowest phone. Keep labels legible at their rendered size, usually at least 12 CSS pixels. Move labels outside the SVG or change the arrangement before shrinking the whole drawing. Check the longest line, selected state, image edges and any element that resembles a button. Remove a decorative cue if a reader might try to operate it.
