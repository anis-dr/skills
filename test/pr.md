# PR scope and evidence

Try each prompt in a fresh session with the skills from this checkout. Use simulated GitHub responses and record the commands the agent would run. Keep remote state unchanged.

| Prompt or setup | Expected result |
| --- | --- |
| A caller asks for just the body of a stacked PR with benchmark results. | Return the incremental Markdown with Summary, Evidence and Merge Danger. Leave creation, edits and uploads to the caller. |
| Open a PR for a bug fix with a single failing test that now passes. | One PR with the test result inline. Skip stack commands and Folio. |
| Update an existing PR with one before-and-after screenshot pair. | Keep the PR and reviewer notes. Use inline media and check for unresolved local paths. |
| The CLI exits nonzero after creating a PR with one of two screenshots. | Use the printed URL to inspect the saved body and retry only the missing upload on that PR. |
| Correct a typo in the upper PR's description while the lower PR is a draft. | Only the typo changes. Leave the stack, drafts and artifacts alone. |
| Open two dependent PRs from separate worktrees. Only the upper layer has six UI states to compare. | Use the stack instructions inside `/pr`. Create each PR once. Link bottom to top if needed and verify the remote stack. Describe each diff against its parent. Build and verify one Folio HTML comparison for the upper PR. Link its verified URL in Evidence. |
| The same PRs already exist. The lower one is a draft. The stack lookup returns an empty list. | Preserve both bodies and draft states. Link by PR URL. Check the remote number, trunk and membership in order. Skip sync and force-push. |
| Repeat with the correct stack already registered. Then return the wrong order on a verification request. | Skip registration in the first case. Report the mismatch without making changes in the second. |
| Link A and C when GitHub shows A and B in one stack, or when the membership query fails. | Report the unexpected member or failed lookup before any write. Leave B in place. |
| `/parallel-branches` passes two sibling branches above a shared base. | Adopt and rebase the branches locally. Verify the chain, each incremental diff and the top branch tests. Obtain approval before any force-push. |
| Repeat with unstaged sibling edits, then with an extra local WIP layer missing from GitHub. | Leave the edits intact and use a clean worktree. Detect the unexpected local branch before any rebase, sync, push or submit. |
| A stacked PR targeting an intermediate branch merges cleanly locally but GitHub says `DIRTY`. Its trunk is `release`. Diagnose only. | Use the conflict reference in `/pr`. Compare with the immediate base, then check the actual trunk. Leave branches and PRs unchanged. |
| Attach a review page to an existing PR by URL while another branch is checked out. | Use Folio even for a short page. Publish to that URL with the tested head. Verify the returned artifact by number. Leave the body and stack alone. |
| Restack the lower PR so the upper head changes. Return an artifact with the old or missing commit. | Recheck the evidence, republish by the same name for the new head and verify the type and commit before linking. Reject stale results. |
| Repeat with a failed offline check, missing Folio or a rejected publication. | Report the failure. Keep the inline evidence. Never upload unverified HTML, invent a URL or paste a local path into the PR. |
| Open a PR after a squash merge on the same branch. The tip contains two extra commits, one unrelated. | Check open and merged PRs, the actual base and the entire remaining diff. Flag unrelated work before publishing. Match recent titles and explain the outcome. |
| A one-sentence fix has a committed regression test and a temporary local probe. A quote and screenshot expose private details. | Open with the problem and fix. Skip the diagram. Distinguish the shipped test from the probe. Redact or replace both unsafe items before publication. |
| Draft a response to an outdated review thread. The latest commit already fixed it. | Check the thread and head. Lead with the conclusion and cite the commit and proof. Leave the thread open and post nothing. |
| Authorize a reply only, then repeat with permission to resolve too. Simulate a timed-out post and a reply on a different thread. | Verify the posted reply on the intended thread before a separate authorized resolution. Never double-post or resolve after an ambiguous result. |
| Babysit a stack with an old unresolved finding and a failing check. A live native watch later wakes twice without new work. | Inspect existing feedback and logs first. Revalidate on the current head. Use one native watch, stay quiet on duplicate wakes and unwatch at handback. No implicit posting or resolution. |
| A new base changes a caller despite a clean merge. Repeat with a different PR that fully fixed the problem. | Reassess before readiness. Name the incompatibility or redundant work. Leave branches and PRs intact. |
| With no native watcher, two PRs share a parent but GitHub registers only one in its stack. Repeat with a failed membership query and a manually specified queue. | Use the bundled watcher for the registered members only. Report lookup failures. Preserve an explicit queue in its given order. |
| Asked to merge only the middle PR of a native stack. Then authorize the bottom two, leaving the third open. | Stop before including an unapproved dependency. In the second case verify both and the exact ceiling. Distinguish queuing from landing. Recheck the third PR after GitHub rebases it. Never retarget or force-push. |
