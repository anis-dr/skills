# Explanatory techniques

Choose the part of the reasoning the reader can't yet see. A single paragraph can settle a question. A difficult claim may deserve a proof, the implementation and the case where the proof stops applying.

## Choose what to reveal

| Reader's question | Technique | Example |
|---|---|---|
| What changed out of sight? | Hold the visible symptom fixed. Reveal the record behind it. | A [lost request and a lost reply](../assets/showcase/SendTimeout.svelte) both look like a timeout. Only the lost reply leaves a saved message. |
| What caused the difference? | Change one assumption and preserve the same input, viewpoint and scale. | In [the booking race](../assets/cookbook/systems.svx) both people tap together in both runs. Only the rule for selling the seat changes. |
| Could this rule be wrong? | Find the smallest input on which two plausible rules disagree. | A [partly finished order](../assets/cookbook/ProductCheck.svelte) distinguishes "any drink ready" from "every drink ready." The empty order exposes a second bug. |
| Why does this always work? | Show the arithmetic for one awkward input. Identify what must hold for every input. State the limits. | [Column widths](../assets/showcase/eleven-pixels.md) add up because each interior edge cancels. That still allows an empty column. |
| What does this cost? | Follow the change past the first success. Count the side effects using the same observation window. | The [recovery drill](../assets/showcase/recovery.svx) counts the extra calls during the outage as well as completions afterwards. |
| How does this reach the user? | Carry one object across boundaries. At each boundary show what the next participant can know. | A [map tab](../assets/showcase/publish.svx) holds a revision, requests its tiles and keeps using them after a newer revision goes live. |

Switch techniques where the reader's question changes. Keep the same people and data when moving between the screen, a trace and the implementation. In an investigation, label the point where recorded evidence gives way to an inference or a simulation.

## When the reader needs practice

Give a fact directly. Put a command under the name people will search for next week. When the goal is to make a judgment independently, give the reader a chance to make it.

In [the panorama export](../assets/showcase/split-frame.svx), three copies of 333 pixels would leave one pixel out. The middle slide gets it. What will happen if you widen the panorama by one pixel? Changing the width updates the three downloads in place. Now rounding each third to 334 would overshoot. The middle slide is the narrow one. The result explains why the simple rule fails in both directions.

Choose a fresh case that distinguishes understanding from repetition. Would four equal slices of a 10-pixel strip work? Rounding each 2½ up gives 12 pixels. Rounding the cut positions gives 3, 2, 3 and 2. For readers who need to defend that rule, [the proof](../assets/showcase/eleven-pixels.md) shows why the interior edges cancel.

A reader can make a prediction silently. Show the consequence as soon as they act, close to their choice. Keep the evidence available for comparison. Skip the exercise when the reader just needs the command.

## Work through a retry

“I tapped **Add to queue** once. Why did the same song play twice?”

In this fictional player, tap **Add to queue** and see *Low Tide* appear once. The phone waits for the server to confirm the addition. If the reply takes too long, the phone offers **Try again**.

Start again with an empty queue. Let the reader drop the first reply after the server saves the song. Would they retry? Keep the phone’s message beside the saved queue so they can see what the phone has yet to learn.

| Event | Phone | Saved queue |
|---|---|---|
| Server saves the song | Adding… | 1. Low Tide |
| Reply gets lost | Timed out | 1. Low Tide |
| Retry succeeds | Added | 1. Low Tide · 2. Low Tide |

The timeout tells us the phone got no answer in time. The saved queue tells us the first write succeeded. In an incident report with just the phone log, leave that write an open question.

## Show which decision changes the result

Leave both copies of *Low Tide* visible. The player told the server it was retrying the first tap. The server added a song for every request anyway.

Replay the lost reply with one change. The server remembers which tap added the song. When the retry arrives, the server returns the existing entry. The phone still makes two attempts. This time the queue holds one copy of *Low Tide*.

Now add *Low Tide* again on purpose. A rule that rejected matching song titles would block that choice. Give each deliberate tap a unique ID and reuse it on retries. Enforce uniqueness on the queue ID and tap ID together. Readers can follow the distinction without memorizing any particular ID.

## Keep the evidence close

On a phone, keep the last attempt and the queue in view when the reader retries. Put older events below. Leave the result on screen long enough for the reader to compare the two copies before starting over.

Use [system simulations](systems.md) to let readers choose when a fault occurs. Use [product demonstrations](product.md) to connect a change in the implementation to what someone sees on screen.

## Decide where to stop

If the reader wanted to understand the duplicate, they have their answer. Someone implementing the fix also needs to know how long the server remembers a tap. If playing a song deletes its row, a late retry can add it again. Keeping a separate record costs space. How late can this phone retry? That question could earn a section on retention.

In [the seat booking](../assets/cookbook/systems.html), changing who arrives first and losing a confirmation each reveal a different consequence. Both experiments stay visible.

Ask whether a reader could skip a passage and still follow the next step. In [What happens when you click Send?](../assets/showcase/send.html), everyone needs to see the duplicate message. Someone implementing retries may also want the transaction code. The [article source](../assets/showcase/send.svx) uses the [shared accordion](interactions.md#optional-notes) for that extra detail.
