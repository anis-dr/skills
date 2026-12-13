---
date: 2026-12-13
---

# Where did the extra pixel come from?

The frame is 11 pixels wide. Each of three equal columns needs 3⅔ pixels. Round each one to four and the last column sticks out of the frame.

<div class="measure" role="img" aria-label="The dashed line marks the frame edge at pixel 11. Three four-pixel columns cross it by one pixel. Columns of four, three and four pixels end exactly on the line.">
  <div class="method">Round each width <b>12 px</b></div>
  <div class="ruler" aria-hidden="true">
    <span style="grid-column: span 4">4</span>
    <span style="grid-column: span 4">4</span>
    <span style="grid-column: span 4">4</span>
    <i></i>
  </div>
  <div class="method">Round the edges <b>11 px</b></div>
  <div class="ruler" aria-hidden="true">
    <span style="grid-column: span 4">4</span>
    <span style="grid-column: span 3">3</span>
    <span style="grid-column: span 4">4</span>
  </div>
</div>

Instead, put the cuts one third and two thirds of the way across the original frame. They land at 3⅔ and 7⅓. Round those positions to **4** and **7**. The middle column gets the three pixels between them.

```ts
function columnWidths(width: number, count: number) {
  const edge = (i: number) => Math.round(i * width / count)
  return Array.from({ length: count }, (_, i) =>
    edge(i + 1) - edge(i)
  )
}
```

## Why the widths always add up

Write the sum out for this frame.

**(4 − 0) + (7 − 4) + (11 − 7) = 11**

Every interior edge appears twice, once with each sign. They all cancel. However many cuts you make, the sum is the right edge minus the left.

This assumes a whole number of pixels and a positive integer column count. If every column needs at least one pixel, cap the count at the width. Try to fit twelve columns into this frame and one will be empty.

<style>
  :global(main) { max-width: 640px; }
  .measure {
    --cut: light-dark(#245486, #a2caf4);
    margin: 2rem 0 2.4rem;
    font: 500 var(--text-small)/1.4 var(--sans);
    font-variant-numeric: tabular-nums;
  }
  .method { display: flex; justify-content: space-between; align-items: baseline; margin: 1.6rem 0 .75rem; }
  .method:first-child b { color: var(--danger); }
  .ruler { display: grid; position: relative; grid-template-columns: repeat(12, 1fr); }
  .ruler span {
    display: grid; place-items: center; height: clamp(42px, 8vw, 60px);
    background: color-mix(in srgb, var(--cut) 15%, var(--bg)); color: var(--cut);
    font: 600 1rem/1 var(--mono);
  }
  .ruler span:nth-child(2) { background: var(--cut); color: var(--bg); }
  .ruler i {
    position: absolute; inset: 0 0 0 auto; width: calc(100% / 12);
    color: var(--danger); background: repeating-linear-gradient(135deg, var(--danger-bg) 0 4px, currentColor 4px 5.5px);
  }
  .ruler::before {
    content: ""; position: absolute; inset: 0; background: linear-gradient(to right, transparent calc(100% - 1px), var(--bg) 0) repeat-x;
    background-size: calc(100% / 12) 22%; background-position: bottom;
  }
  .ruler::after { content: ""; position: absolute; inset: -6px calc(100% / 12) -6px auto; border-right: 1px dashed var(--ink); }
</style>
