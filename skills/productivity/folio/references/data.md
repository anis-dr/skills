# Exploring data

[Open the ferry example](../assets/cookbook/data.html) or read the [page source](../assets/cookbook/data.svx) and [simulation](../assets/cookbook/DataFerry.ts). It follows 84 fictional departures through six different questions. For a new piece, choose the one view that best answers the reader’s question. A short table can do the job when exact numbers matter more than shape.

Import each control by name in a `.svx` or Svelte component. They work on local data. A frame supplies the border and inset when the figure needs them. The controls also work inside a custom layout.

```svelte
<script lang="ts">
  import { LineChart } from "$ui/line-chart";

  let sample = $state(2);
</script>

<LineChart label="Riders" bind:active={sample} reference={{ value: 80, label: "80 seats" }}
  labels={["07:30", "08:00", "08:30", "09:00", "09:30"]}
  series={[
    { label: "Wed", values: [61, 76, 124, 74, 52], area: true },
    { label: "Tue", values: [60, 72, 86, 62, 55] },
  ]}
  annotations={[{ index: 2, text: "38 more riders than Tuesday" }]}/>
```

## Follow a change

**[LineChart](../app/src/lib/components/ui/line-chart/line-chart.svelte) from `$ui/line-chart`** · Supply a `label`, two or more equally spaced `labels`, and a `series` array. Each series needs a name in `label` and one finite number per sample in `values`. Set `area: true` to shade to zero. Optional `color` accepts a CSS color or theme variable. Use `unit` for a suffix such as `"%"`. Keep units consistent across series. For a known limit, pass `reference` with a numeric `value` and a short `label`. The dashed guide stays at the same height across ranges and series selections.

- Hover, tap or scrub to inspect all visible series at the same instant. Bind two plots to the same zero-based `active` index when they share a time axis. The first two series use a solid line with a circle and a dashed line with a square. Readers can toggle series by name. The slider announces the visible values at the selected sample.
- `annotations` pair a sample `index` with short `text`. Selecting the note returns the crosshair to that sample.
- For a closer look, pass `ranges` as objects with `label`, `start` and `end`. Both endpoints are inclusive indices. Use at least two samples per range. Bind `range` to the selected range index. The vertical scale stays fixed.

**[Heatmap](../app/src/lib/components/ui/heatmap/heatmap.svelte) from `$ui/heatmap`** · Use for patterns across two dimensions, such as weekday and departure time. Pass `label`, string arrays `rows` and `columns`, and a rectangular numeric matrix `values[row][column]`. Bind `active` to a zero-based pair to show underlying records with the selected cell. Set `unit`, a single CSS `color`, and `interval` to label every nth column. The selected column keeps its label even between ticks. The color scale spans the whole matrix. Use the same record to explain the number below the grid. In the ferry example, 44 people waiting plus 74 new arrivals fill 80 seats and leave 38 behind.

## Find exceptions and inspect timing

**[Distribution](../app/src/lib/components/ui/distribution/distribution.svelte) from `$ui/distribution`** · Supply a `label`, numeric `values` and optional `unit`. Pass raw observations. The control groups them into equal-width bins, 20 by default. Tap a bar to inspect the observed range and count. Amber hatching identifies values more than 1.5 interquartile ranges below the first quartile or above the third. Expand the outlier count to see them.

Set `bins` to a positive integer and bind `percentile` to a choice in `percentiles` (default 50, 90, 95 and 99, initially 95). The calculation uses nearest rank. With 84 observations, p95 is the 80th smallest value. Ties can raise the share at or below it.

**[ZoomTimeline](../app/src/lib/components/ui/zoom-timeline/zoom-timeline.svelte) from `$ui/zoom-timeline`** · For intervals on a continuous axis, pass `label`, `min`, `max` and `events`. Each event has a `label`, numeric `start` and `end`, and optional `detail` and CSS `color`. Keep each interval within the bounds and give it positive duration. Use a single unit, such as minutes after midnight, and supply `format(time)` for display.

Selecting a row reveals its exact interval. Zoom centers on the selected interval when visible. Drag the overview window to pan or select the zoom factor to fit the full timeline. Bind `active` to the row index and `zoom` to the magnification. `maxZoom` defaults to 16.

## Try a scenario or check the records

**[ScenarioCalculator](../app/src/lib/components/ui/scenario-calculator/scenario-calculator.svelte) from `$ui/scenario-calculator`** · Each entry in `inputs` supplies an `id`, `label`, default `base`, `min`, `max`, and optional `step` and `unit`. Supply a pure `calculate(inputs)` function that takes a record of numbers by ID and returns the outcome numbers by ID. Each entry in `metrics` supplies the outcome `id`, a `label` and an optional `format(value)` function.

The `base` inputs define the comparison column. Set `initial={{ seats: 90 }}` to open on a specific scenario and restore it with Reset. Use `bind:values` to share the current overrides. Omitted inputs use their base values. Use `baseline` and `scenario` to name the two columns. Each nonnegative metric has its own bar scale. Show assumptions and rounding in the surrounding text.

**[DataGrid](../app/src/lib/components/ui/data-grid/data-grid.svelte) from `$ui/data-grid`** · Pass `label`, `rows`, a stable unique string `key(row)` and `columns`. Each column has an `id`, a `label`, and a `value(row)` that returns a string or number for sorting. Set `numeric: true` to right-align, `format(row)` for display and search, and `group: true` to offer grouping. Grouping puts equal values together and sorts within each group. A separator marks the start of each group. Group labels stay in the rows so paging keeps the same height.

Supply a short `detail(row)` snippet to show the selected record in the space reserved beside the pager. Bind `expanded` to its key or `null`. Keep the explanation to two phone lines. Longer details scroll inside the footer. Other bindable props are `query`, `groupBy` (column ID), and `sort` with a `column` ID and optional `descending` flag. Default `pageSize` is 10. Put the records discussed in the text on the first page so the reader can find them immediately. For a compact table that needs only row disclosure, use [ExpandableTable](interactions.md) instead.
