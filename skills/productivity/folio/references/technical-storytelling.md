# Technical storytelling

“I tapped **Add to queue** once. Why did the same song play twice?”

That question can carry a whole explanation of retries. The choices below work independently. An announcement might need only a short recording of the new control. An essay can linger on the second time the song starts. Give a long technical argument as much room as its evidence needs.

## Let the reader break something familiar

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

Now add *Low Tide* again on purpose. A rule that rejected matching song titles would block that choice. This is where the implementation detail helps. Give each deliberate tap a unique ID and reuse it on retries. Enforce uniqueness on the queue ID and tap ID together. Readers can follow the distinction without memorizing any particular ID.

## Keep the evidence close

On a phone, keep the last attempt and the queue in view when the reader retries. Put older events below. Leave the result on screen long enough for the reader to compare the two copies before starting over.

Use [system simulations](systems.md) to let readers choose when a fault occurs. Use [product demonstrations](product.md) to connect a change in the implementation to what someone sees on screen.

## Decide where to stop

If the reader wanted to understand the duplicate, they have their answer. Someone implementing the fix also needs to know how long the server remembers a tap. If playing a song deletes its row, a late retry can add it again. Keeping a separate record costs space. How late can this phone retry? That question could earn a section on retention.

For a longer piece, carry the same people, data and unresolved questions across sections. In [the seat booking](../assets/cookbook/systems.html), changing who arrives first and losing a confirmation each reveal a different consequence. Both experiments stay visible.

Ask whether a reader could skip a passage and still follow the next step. In [What happens when you click Send?](../assets/showcase/send.html), everyone needs to see the duplicate message. Someone implementing retries may also want the transaction code. The [article source](../assets/showcase/send.svx) uses the [shared accordion](interactions.md#optional-notes) for that extra detail.
