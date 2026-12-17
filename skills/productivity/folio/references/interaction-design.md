# Interaction design

Try the action as a sentence. "After two failed attempts, Retry disappears." If changing the input doesn't reveal anything useful, a sentence or still may already do the job. For a working view, choose a [component by what the reader can do](components.md).

## Design around the action

- **Change one assumption.** Use one control and derive every affected view from that value. Give comparisons common units, scales and clocks. Keep final totals distinct from progress during playback.
- **Inspect a record.** Keep the target under the reader's finger. Reserve room for details, anchor column widths across pages and keep the pager in place on the last page. Selected fills should cover the intended region evenly.
- **Follow a path.** Use the [D2 drawing](diagrams.md#interactive-diagrams). Trace the actual connector, including bends and label gaps. Select the destination on arrival. Keep the other branches visible. Reserve motion for the thing being transferred, such as a value moving from memory to a worker. Use a statechart when actions have preconditions, a waterfall for elapsed time and a diagram for topology.
- **Replay a sequence.** Use [Playback](../app/src/lib/components/ui/playback/playback.svelte) from `$ui/playback` for the button, scrubber and readout. In the [chat](../assets/showcase/SendTimeline.svelte), `format` names the delivery state. Theo receives the message before Mina sees the second check. Scrubbing back between those events must restore both facts. Use elapsed time when speed or delay matters. Start on a useful frame and let readers restore the example the prose describes.
- **Compare two implementations.** When keeping the first result in sight matters, render the same experiment twice with independent controls. Keep the people, input and timing fixed. The [seat booking](../assets/cookbook/systems.html) shows the outcome of each attempt on both passengers’ screens.
- **Narrow a search.** In [binary search](../assets/cookbook/Search.svelte), a pointer marks the value being tested. A bracket shows which values survive the test. Leave the numbers in place so readers can follow what was eliminated.

## Compare two runs

Pick the instant that answers the question. In the [runtime examples](../assets/showcase/runtime.html) the Go build has finished at 64 seconds. The Rust build still has 117 seconds left. A pair of independently looping animations would lose that comparison.

- Draw the same object at the same scale in each pane. In the [compiler presses](../assets/showcase/RuntimeBuild.svelte) both clocks start together. Each stops when its own binary is ready. Leave the first result in place while the other run finishes.
- Give marks a unit. In the [heap](../assets/showcase/RuntimeHeap.svelte), one cell holds one block. A striped cell holds unreachable data until the next collection. The latency trace shares the same sample index. A texture earns its place when it distinguishes two states even in grayscale.
- Make the outcome legible at rest. Pair a short label with a steady readout and put the drawing between that row and the controls. Keep text in HTML when the drawing scales. At phone width keep the two views together if the labels fit. Otherwise stack them above the same scrubber.
- Use the fraction between events. Follow a value along its path, let it arrive, then update the receiving register. In the [print shop](../assets/cookbook/Dispatch.svelte), the sheet advances through the slot for the duration of the job. The printed count changes when the last line clears the slot.
- Derive every state from the cursor. Rewind the [two writers](../assets/showcase/RuntimeRace.svelte) to step two. Both read 20. Change the locking rule, then find the step where the second worker reads 21. The values must hold whether the reader plays, skips or goes backwards.

Use [Compare and Playback](interactions.md#set-the-edges) for the shared layout and controls. Keep the subject, equations and artwork in the document. The [source page](../assets/showcase/runtime.svx) imports five independent drawings and a [local stylesheet](../assets/showcase/runtime.css).

## Keep the interaction steady

Position the action and result so a reader can see both on a phone. Keep the selected state visible as values change. Use tabular digits and reserve space for the longest label or result. In a [passenger screen](../assets/cookbook/SystemsTicket.svelte), the status changes in place. In the [booking race](../assets/cookbook/SystemsRace.svelte), the button stays under the reader's thumb.

Respond to a tap immediately. Use motion to show what moved or which item changed. Respect reduced motion and keep the outcome visible after playback. Make blocked actions understandable and let readers return to the decision. Use [Button](../app/src/lib/components/ui/button/button.svelte) for ordinary actions. Save color and icons for information the reader can use.

## Watch a complete run

Play through the first arrival, the result and the reset at normal speed. If you have a motion reference, record both and compare their playback on the same time scale. Cover the controls. Can you still follow what moved, which side finished first and why the totals differ? Watch for long idle stretches, early reveals and jumps between steps. A finished side can hold while the other continues. If waiting is the point, show what ends the wait. The [retry simulation](../assets/showcase/RetryLab.svelte) counts down to the next attempt while the server sits idle.

Use one loop for a repeating comparison. Hold the result long enough to read it. Check that leaving the viewport pauses work, returning resumes it and a deliberate pause or seek stays put. With reduced motion, open on a useful result.

## Try to break it

Cover the instructions for a moment. Can you tell what you can do, whose screen you’re looking at and what changed after one tap? If a reader has to decode a legend or a row of controls first, simplify the opening view.

At 375 and 390 CSS pixels, exercise the controls the piece uses. For a grid, tap consecutive rows, sort twice, group, filter to zero results and move through the last page. Compare the screen position of the control before and after each action. Test both ends of sliders, long values, a second play and a change during playback. Use a real touch event where available. Repeat the decisive action at desktop width.

Let a bare label stay a label. A resize cursor can hint at optional dragging on desktop. Provide direct input or buttons for touch. Keep controls near their effect, avoid repeated glyphs and use motion only to clarify a change.

## Check the bundled examples

From the Folio directory, run `bun install --frozen-lockfile --cwd app` if dependencies are missing. Run `node app/checks.mjs` to exercise the shipped HTML offline. Add `--rebuild` to regenerate the cookbook and showcase files first. Rebuilding uses Bun and D2 with TALA. The checks use Playwright Core with a local Chromium browser. Set `CHROME_PATH` if it lives outside the standard locations.
