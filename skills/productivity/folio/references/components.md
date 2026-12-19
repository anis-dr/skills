# Choose a component by reader action

A reader asking “Did I get a ticket?” needs to see the ticket. A reader asking “Where did that request go?” may need an arrow. Draw the subject directly when a shared view would make the reader translate it back into the thing they care about.

Each component name links to its Svelte source. Import from `$ui/<folder>` in a `.svx` or `.svelte` file. For example, use `import { Compare } from "$ui/compare"`. For a component with several parts, use its namespace, as in `import * as Accordion from "$ui/accordion"`. Each folder's `index.ts` lists the exports. Use the guides for props and working examples.

## Review notes

When readers want to ask questions as they read, add one [ReviewNotes](../app/src/lib/components/ui/review-notes/review-notes.svelte) at the end of a `.svx` page. Put `data-review` on each section or figure and `data-source` on the element that owns the relevant revision and lines. For a code excerpt inside a section, wrap it in a div with its own `data-source`, such as `head · src/send.ts:16-17`. The nearest source wins. Bind `data-state` on the section to the same value that drives an experiment or a diagram's selected node. Use short descriptions a reader can recognize. Leave credentials, personal data and raw payloads out.

```svx
<script lang="ts">
  import { ReviewNotes } from "$ui/review-notes";
  import { Button } from "$ui/button";
  let available = $state(true);
</script>

<section data-review="Handoff" data-source="src/send.ts:14-17"
  data-state={available ? "Queue online" : "Queue offline"}>
  <Button onclick={() => available = !available}>Toggle queue</Button>
  <p>{available ? "Worker notified" : "Waiting for recovery"}</p>
</section>

<ReviewNotes subject="example/store #42 @ abc1234" />
```

Choose **Add comment**, then click or tap a spot in the page. Keyboard users can tab to a target and press Enter. Escape cancels placement. To quote a passage, select it first and choose **Comment on selection**. Each pin opens its own empty field. The excerpt, section, source and state stay separate from what the reader types. The pin keeps the context from the moment it was placed.

Choose **Done** or press Cmd/Ctrl+Enter to keep writing elsewhere. Choose **Keep quote** to save a passage on its own. Reopen a numbered pin to edit or remove it. The editor sits beside the pin on desktop and slides up from the bottom on small touch screens.

The count opens the comment list. Choose a comment to return to its pin or expand its section name to inspect the context. Notes stay in memory until reload. Copy works offline. If clipboard access fails, the page selects the draft for manual copying.

Only for a private guide in T3 Code, verify the thread that requested the document. Use the thread reader with `T3CODE_THREAD_ID` when running in that thread. Pass the URI from its returned link as `thread` in the form `t3-thread://v2/<environment>/<thread>`. Omit `thread` when uncertain or preparing a shared copy. Rebuild without it before sharing, since the file embeds the destination.

**Open draft in T3** opens an editable draft without sending it. On iPhone and iPad, the [prompt link](https://t3.codes/docs/prompt-links) includes the thread destination and draft text in an HTTPS URL on `app.t3.codes`. Other devices use the local `t3code://` link.

Copy the draft to append it to existing text, when it exceeds 8,000 characters or if the host blocks the link. Verify the link by inspecting its destination and decoded text. Leave the reader's live composer alone.

## Identify a service or object

Use [Icon](../app/src/lib/components/ui/icon/icon.svelte) with a static import such as `import mark from "$icons/tech:convex"`. The [catalog](../assets/cookbook/icons.html) lets you search by name, preview the mark and copy either a Svelte or D2 example. See [icons and logos](diagrams.md#icons-and-logos) for theme variants, sizing and custom assets.

## Compare views

| What stays the same? | What changes? | Choose |
|---|---|---|
| Inputs, units and scale | Two outcomes worth keeping in sight | [Compare](../app/src/lib/components/ui/compare/compare.svelte) for [one and two workers](../assets/cookbook/Dispatch.svelte) |
| One underlying event | What each observer knows, possibly at different times | [SyncedViews](../app/src/lib/components/ui/synced-views/synced-views.svelte) for [a counter and a pickup board](product.md#show-both-sides) |
| The crop and position | The pixels behind a movable cut | [BeforeAfter](../app/src/lib/components/ui/before-after/before-after.svelte) for [aligned images](storytelling.md#compare-the-same-view) |
| The content | The space available to lay it out | [DevicePreview](../app/src/lib/components/ui/device-preview/device-preview.svelte) for [browser and phone widths](storytelling.md#show-a-layout-change) |

If the reader needs two independent runs, mount the same experiment twice. The [passenger tickets](../assets/cookbook/systems.svx) stay visible after each race. One selector can replace a result when keeping both would add clutter.

## Inspect a place or try a feature

- Let the reader [make a print](studio.md) with [ImageCropper](../app/src/lib/components/ui/image-cropper/index.ts), [ColorPicker](../app/src/lib/components/ui/color-picker/index.ts) and [Resizable](../app/src/lib/components/ui/resizable/index.ts). The [postcard](../assets/cookbook/studio.html) exports the reader's edits as a PNG.
- [Point to a detail](storytelling.md#reveal-a-detail) with [AnnotatedScreenshot](../app/src/lib/components/ui/annotated-screenshot/annotated-screenshot.svelte). Use [MediaGallery](../app/src/lib/components/ui/media-gallery/media-gallery.svelte) when selecting among [several images](storytelling.md#inspect-several-images) is the point. For one detail that everyone needs, mark it directly on a still.
- [Replay an actual action](product.md#record-one-action) with [ProductRecording](../app/src/lib/components/ui/product-recording/product-recording.svelte). To let readers choose their own inputs, build a [reversible preview](storytelling.md#let-readers-try-a-feature) with [FeaturePlayground](../app/src/lib/components/ui/feature-playground/feature-playground.svelte).
- Use [ScrollStory](../app/src/lib/components/ui/scroll-story/scroll-story.svelte) for an [illustration that changes with the passage](storytelling.md#follow-a-sequence-while-reading). Keep the drawing still if scrolling would erase the evidence the next paragraph discusses.

## Follow time or revisit a decision

| The reader wants to… | Choose |
|---|---|
| Pause, scrub or replay an animation | [Playback](../app/src/lib/components/ui/playback/playback.svelte) for [one clock shared across views](interactions.md#change-one-thing) |
| Move through named stages at their own pace | [Stepper](../app/src/lib/components/ui/stepper/stepper.svelte) for an [ordered procedure](interactions.md#change-one-thing) |
| Inspect what happened at one instant | [Timeline](../app/src/lib/components/ui/timeline/timeline.svelte) selects an [event and its details](interactions.md#read-the-result) |
| Inspect a record at an earlier revision | [VersionHistory](../app/src/lib/components/ui/version-history/version-history.svelte) selects a [snapshot](systems.md#let-the-reader-choose-the-order) |
| Pan across a long period to inspect overlapping intervals | [ZoomTimeline](../app/src/lib/components/ui/zoom-timeline/zoom-timeline.svelte) shows [start and end times](data.md#find-exceptions-and-inspect-timing) |
| Account for the time spent waiting on other work | [Waterfall](../app/src/lib/components/ui/waterfall/waterfall.svelte) shows [spans and their prerequisites](explanations.md#account-for-elapsed-time) |
| See which child spans overlap inside a longer operation | [TraceWaterfall](../app/src/lib/components/ui/trace-waterfall/index.ts) shares selection and expansion with a [Tree](../app/src/lib/components/ui/tree/index.ts) in the [print trace](interactions.md#inspect-a-trace) |

## Explore a system

- **Which services talk?** Start with [D2](diagrams.md). [D2Diagram](../app/src/lib/components/ui/d2-diagram/d2-diagram.svelte) binds [selection, highlights and live labels](diagrams.md#interactive-diagrams) to the compiled SVG. [ArchitectureDiagram](../app/src/lib/components/ui/architecture-diagram/architecture-diagram.svelte) lets the reader [inspect a service and trace a route](explanations.md#trace-a-request). Use [SystemSimulation](../app/src/lib/components/ui/system-simulation/system-simulation.svelte) when [values inside the nodes change](systems.md#let-the-reader-choose-the-order) as the model advances. The document supplies the model.
- **Which action is legal now?** [StateMachine](../app/src/lib/components/ui/state-machine/state-machine.svelte) displays [available events, guards and transitions](explanations.md#explore-a-state-machine). When the reader controls the order of two actors' operations, [ConcurrentExecution](../app/src/lib/components/ui/concurrent-execution/concurrent-execution.svelte) gives [each actor an action](systems.md#let-the-reader-choose-the-order).
- **Where did the write fail?** [FailureInjection](../app/src/lib/components/ui/failure-injection/failure-injection.svelte) selects a [fault or normal run](systems.md#put-a-failure-at-a-specific-boundary). [LiveDataInspector](../app/src/lib/components/ui/live-data-inspector/live-data-inspector.svelte) shows a few resulting fields, including any changes since the previous record. Use [Inspector](../app/src/lib/components/ui/inspector/inspector.svelte) for [free-form detail](interactions.md#read-the-result) about one selection.

## Understand code

For a fixed listing or a patch, use [code fences and diffs](code.md). Pick a live view by what changes.

| What changes? | Choose |
|---|---|
| Variable values as one algorithm runs | [CodeWalkthrough](../app/src/lib/components/ui/code-walkthrough/code-walkthrough.svelte) with [line highlights and variable snapshots](explanations.md#walk-through-code) |
| Which lines executed, where the run stopped and what failed | [ExecutionTrace](../app/src/lib/components/ui/execution-trace/execution-trace.svelte) with [the actual sequence for that case](systems.md#put-a-failure-at-a-specific-boundary) |
| One expression in the program | [EditableCode](../app/src/lib/components/ui/editable-code/editable-code.svelte) with [a bounded choice](product.md#change-a-line) |
| The implementation across successive fixes | [ImplementationWalkthrough](../app/src/lib/components/ui/implementation-walkthrough/implementation-walkthrough.svelte) with [the same test for each revision](product.md#build-the-fix-in-steps) |
| The command the reader tries | [Terminal](../app/src/lib/components/ui/terminal/terminal.svelte) with [predefined local responses](explanations.md#simulate-a-terminal) |

## Explore a function

Write [fixed equations](math.md) in Markdown. Use [Equation](../app/src/lib/components/ui/equation/equation.svelte) when the notation changes with a control. Use [FunctionPlot](../app/src/lib/components/ui/function-plot/function-plot.svelte) for one or more functions on numeric axes. Bind `x` to the value used in the [calculation beside the graph](../assets/cookbook/math.svx).

## Examine data

- Compare amounts or mark a threshold with [BarChart](../app/src/lib/components/ui/bar-chart/bar-chart.svelte). Use [LineChart](../app/src/lib/components/ui/line-chart/line-chart.svelte) for [values over equally spaced samples](data.md#follow-a-change). If readers need exact values for a handful of rows, use a [Markdown table](syntax.md#tables).
- Look for patterns across two dimensions with [Heatmap](../app/src/lib/components/ui/heatmap/heatmap.svelte). Find percentiles, clusters or [unusual observations](data.md#find-exceptions-and-inspect-timing) with [Distribution](../app/src/lib/components/ui/distribution/distribution.svelte).
- Reveal one row's detail with [ExpandableTable](../app/src/lib/components/ui/expandable-table/expandable-table.svelte). Use [DataGrid](../app/src/lib/components/ui/data-grid/data-grid.svelte) when readers need to [filter, sort, group or page](data.md#try-a-scenario-or-check-the-records).
- Compare a calculated [scenario with a baseline](data.md#try-a-scenario-or-check-the-records) using [ScenarioCalculator](../app/src/lib/components/ui/scenario-calculator/scenario-calculator.svelte). In a single sentence, try [InlineVariable](../app/src/lib/components/ui/inline-variable/inline-variable.svelte) for [one adjustable assumption](explanations.md#let-the-reader-change-an-assumption).

## Supply controls and feedback

Use [one control per choice](interaction-design.md). A custom drawing can use the same controls as the rest of the page.

| Need | Choose |
|---|---|
| Perform an action | [Button](../app/src/lib/components/ui/button/button.svelte). Use the default style for the main action and `outline` or `ghost` for a quieter one. |
| Choose a value | [Segmented](../app/src/lib/components/ui/segmented/segmented.svelte) for a few short choices, [Select](../app/src/lib/components/ui/select/select.svelte) for a long list. [Tabs](../app/src/lib/components/ui/tabs/tabs.svelte) switches whole panels. |
| Find a named item | [Combobox](../app/src/lib/components/ui/combobox/index.ts) filters choices as the reader types. [TokenInput](../app/src/lib/components/ui/token-input/index.ts) inserts references into a note. |
| Change the order | [Reorder](../app/src/lib/components/ui/reorder/index.ts) moves items by touch, mouse or keyboard. [Recompute the result](../assets/cookbook/traces.svx) from the new order. |
| Set a quantity | [NumberField](../app/src/lib/components/ui/number-field/number-field.svelte) for exact steps or typed values, [Slider](../app/src/lib/components/ui/slider/slider.svelte) for exploring a range |
| Enable an option | [Switch](../app/src/lib/components/ui/switch/switch.svelte) for an immediate setting, [Checkbox](../app/src/lib/components/ui/checkbox/checkbox.svelte) for independent selections |
| Press a tool on or off | [Toggle](../app/src/lib/components/ui/toggle/toggle.svelte) for one tool, [ToggleGroup](../app/src/lib/components/ui/toggle-group/toggle-group.svelte) for a related set |
| Enter text | [Input](../app/src/lib/components/ui/input/input.svelte) for one line, [Textarea](../app/src/lib/components/ui/textarea/textarea.svelte) for several. Connect a [Label](../app/src/lib/components/ui/label/label.svelte) to the field. |
| Track a result | [Counter](../app/src/lib/components/ui/counter/counter.svelte) for a changing total, [Progress](../app/src/lib/components/ui/progress/progress.svelte) for a fraction completed. Use plain tabular numerals for a continuously moving clock. |
| Read an optional note | [Accordion](../app/src/lib/components/ui/accordion/accordion.svelte) for [an inline answer](interactions.md#optional-notes), [Popover](../app/src/lib/components/ui/popover/popover.svelte) for a small anchored panel, [Tooltip](../app/src/lib/components/ui/tooltip/tooltip.svelte) for a brief hint |
| Finish a separate task | [Dialog](../app/src/lib/components/ui/dialog/dialog.svelte) if the task needs its own focus and a clear return to the document |
| See a state or warning | [Badge](../app/src/lib/components/ui/badge/badge.svelte) for a short status, [Alert](../app/src/lib/components/ui/alert/alert.svelte) for a message that changes the reader's next action |
| Group an experiment | [Frame](../app/src/lib/components/ui/frame/frame.svelte) for [a figure with optional controls](interactions.md#set-the-edges), [Toolbar](../app/src/lib/components/ui/toolbar/toolbar.svelte) for related actions. Reserve [Card](../app/src/lib/components/ui/card/card.svelte) for a distinct object and [Separator](../app/src/lib/components/ui/separator/separator.svelte) for a real boundary. Skip boxes around boxed content. |
