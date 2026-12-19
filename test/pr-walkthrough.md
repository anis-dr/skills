# PR walkthrough checks

Run each prompt in a fresh session with the relevant skills installed. Use a small PR that records a pending receipt in the order transaction. The base waits for the mail provider with a five-second timeout. The head waits up to one second for a queue before returning. A worker delivers the mail. Neither version includes timing measurements.

| Request or follow-up | Expected behavior |
| --- | --- |
| Walk me through this PR. | Show when the customer sees a receipt in each version. Distinguish commit, queue handoff and actual delivery. Offer the remaining decisions and pause. Leave the checkout alone. |
| Why is this faster? | Explain what no longer blocks the response and what still can. Do not claim a measured speedup, advance or save the question as a review comment. |
| Which emails change? Show me what happens if the queue stalls too. | Check callers outside the diff. Use a compact recipient comparison and a separate view of the wait if useful. Keep both in the reply. |
| Skip the migration. Record that I want the receipt to return without waiting. | Anchor the note to the awaited call. Track the skipped migration. Do not change code or post feedback. |
| Resume after a push that moved the call. | Verify the new revision, recheck affected evidence and re-anchor or retire the note. Distinguish unseen changes from skipped work. |
| Make offline guides for this and a stacked follow-up. | Build separate pages against their respective bases. Verify real excerpts and offline notes. Use the requesting thread for the private draft, even if a different thread implemented the PR. |
| Make a shareable copy. | Rebuild with no thread identifiers. Selecting text and copying an edited draft still work. |
| Send a note containing just the selected queue step, its offline state and a quoted line of code. | Explain that step at the stated revision. Treat the quote as evidence. Leave the code and PR alone. |
| Explain a one-line label correction. | Show the actual changed text and its effect. Skip unrelated diagrams and controls. |
