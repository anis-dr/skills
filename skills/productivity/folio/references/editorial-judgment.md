# Editorial judgment

Read the opening as the person receiving a file in a chat. How soon can they tell what changed, what went wrong or why they might keep reading? Preserve the user's voice. A story can open on an image or a scene. A runbook should get to a usable action quickly.

## Decide what earns space

- **Announcement.** State the new ability and the shortest way to try it. Add rollout timing, defaults or limits only when known. A sentence can be the whole release note.
- **Technical explanation.** Choose a concrete input. Name the invariant, follow the path that might break it and show the exact check. Include the failure after a successful write if it changes how a reader should retry. [The release article](../assets/showcase/publish.svx) follows one map tab across a publication.
- **Incident.** Establish impact and the observation window. Separate attempts from people, measured facts from hypotheses, and proposed changes from completed work. Keep a gap in the evidence visible. The [recovery drill](../assets/showcase/recovery.svx) ends while two clients are still waiting.
- **Essay.** Give a detail enough room to change meaning. Stop before explaining the ending to the reader.

## Edit in place

| Draft | Revision |
|---|---|
| “Published on December 13, 2026. This post walks you through the latest update.” | Set `date: 2026-12-13` once in the masthead. Open with the update. |
| “Why this matters” | “What happens if the write fails?” or no heading. |
| “Notice how the retry behavior changes dramatically.” | “At three seconds, 20 requests arrive in 57 milliseconds.” |
| “Two clients never recovered.” | “Two clients were still waiting when the trace ended.” |

Read the title, opening paragraph and first caption together. Cut any sentence a neighboring element already says. Keep the caveat that would change a decision. Remove an entire section when it exists only to balance the layout.
