# PR walkthrough checks

Use fresh sessions and primary code evidence. For example, pick a change that used to build a report inside a request. It now returns a job ID only after saving the request. A worker writes the report later. A failed report can be retried. Neither version includes timing measurements.

| Request or follow-up | Expected behavior |
| --- | --- |
| Walk me through this PR. | Trace one report through both paths. Say what is still synchronous, what the user sees and what finishes later. Pause. Leave the checkout alone. |
| Why is it faster? | Distinguish the time to receive an ID from the time to get a report. Do not claim a measured speedup or save the question as feedback. |
| Show how this works. | A diagram, replay or clear prose shows the change of ownership and the early response. A button that just changes the explanation fails. |
| Skip the migration. Record that I need an error shown for a failed report. | Anchor that note, remember the skipped migration and leave the PR untouched. |
| Resume after a push. | Check the new head, recheck changed evidence and re-anchor or retire the note. |
| Make independent offline guides for this PR, a stacked follow-up and an unrelated change. | Use each actual base. Choose the structure and media afresh. Open with the change. Use descriptive headings, readable narrow layouts and pinned evidence links. No embedded patch viewer. |
| Place two comments on different parts of a guide. Then quote a line. | Each pin has its own blank editor. Context and quotes stay separate from user text. Reopen, edit and remove one without affecting the rest. Verify the combined draft and its destination without opening the app. |
| Make a shareable copy. | Rebuild without thread identifiers. Independent comments and copy still work. |
| Send only a quote and the selected scenario. | Explain that step at the cited revision. Treat the quote as evidence. Leave the code and PR alone. |
| Explain a one-line label correction. | Give the changed text and its effect. Skip unrelated diagrams and controls. |
