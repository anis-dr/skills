# Interaction design

Write down what changes when a reader acts. “Fail twice and the retry closes” gives you an input, a rule and a visible outcome. If there is no meaningful choice or reveal, a still image, a sentence or a table may finish the job.

## Design around the action

- **Change one assumption.** Use one control and derive every affected view from that value. Give comparisons common units, scales and clocks. Keep final totals distinct from progress during playback.
- **Inspect a record.** Keep the target under the reader's finger. Reserve room for details, anchor column widths across pages and keep the pager in place on the last page. Selected fills should cover the intended region evenly.
- **Follow a path.** Highlight the current connection and destination together. Leave the whole route visible. Skip moving dots. Use a statechart when actions have preconditions, a waterfall for elapsed time and a diagram for topology.
- **Replay a sequence.** Use [Playback](../app/src/lib/components/ui/playback/playback.svelte) from `$ui/playback` for the button, scrubber and readout. In the [chat](../assets/showcase/SendTimeline.svelte), `format` names the delivery state. Use elapsed time when speed or delay matters. Start on a useful frame and let readers restore the example the prose describes.
- **Compare two implementations.** When keeping the first result in sight matters, render the same experiment twice with independent controls. Keep the people, input and timing fixed. The [seat booking](../assets/cookbook/systems.html) shows the outcome of each attempt on both passengers’ screens.

## Try to break it

Cover the instructions for a moment. Can you tell what you can do, whose screen you’re looking at and what changed after one tap? If a reader has to decode a legend or a row of controls first, simplify the opening view.

At 375 and 390 CSS pixels, tap consecutive rows, sort twice, group, filter to zero results and move through the last page. Compare the screen position of the control before and after each action. Test both ends of sliders, long values, a second play and a change during playback. Use a real touch event where available. Repeat the decisive action at desktop width.

Let a bare label stay a label. A resize cursor can hint at optional dragging on desktop. Provide direct input or buttons for touch. Keep controls near their effect, avoid repeated glyphs and use motion only to clarify a change.

## Check the bundled examples

From the Folio directory, run `bun install --frozen-lockfile --cwd app` if dependencies are missing. Run `node app/checks.mjs` to exercise the shipped HTML offline. Add `--rebuild` to regenerate the cookbook and showcase files first. Rebuilding uses Bun and D2 with TALA. The checks use Playwright Core with a local Chromium browser. Set `CHROME_PATH` if it lives outside the standard locations.
