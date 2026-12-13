# Art direction

Start with what a reader should recognize at a glance. A photo editor might see an entire roll and a grease-pencil circle. An engineer might see the exact query responsible for a lost update. Sketch the first screen around that object. Leave it out if the opening sentence already does the work.

## Choose the scale

- For a short post, try the product at actual reading size with one action or one still. The [contact sheet](../assets/showcase/ContactSheet.svelte) shows which frame someone would pick. Adding a carousel would hide the comparison.
- Give an essay its own rhythm. In [the island story](../assets/showcase/Causeway.svelte), the line of text stays short while the horizon extends past it. An illustration can fill the width without a frame, header or caption.
- In a dense explanation, keep identifiers and units legible. Let the reader scan down a common edge. Break out a diagram only when more width makes the relationships easier to see.

## Work with the page

Use the house masthead for an anonymous mark, the creation date and the theme switch. A local `logo` replaces the mark. Include the publisher's name only when supplied or requested. Skip filler metadata and invented release numbers.

For a different measure, import a small stylesheet in the document's script. [Fold's stylesheet](../assets/showcase/fold.css) narrows only the prose and lets figures occupy the full column. Scope page-specific selectors to the document. Keep custom figure styles in the component. The plain `figure` element has a background, padding and a border by default.

On a phone, compare the size of a plotted label with the surrounding paragraph. If the label becomes fine print, move it outside the SVG, use fewer ticks, change the arrangement or allow local scrolling. Check the selected row, end of a slider and longest text in each theme. Remove ornament that reads like a control.
