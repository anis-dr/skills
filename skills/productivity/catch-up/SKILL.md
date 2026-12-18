---
name: catch-up
description: "Give a read-only briefing on one thread. Use for 'catch up', 'catch me up' or a recap since the user's last message. Default to the current thread unless the user names an earlier one."
---

# Catch up

Read and reply only. Earlier instructions and approvals explain the work. They do not authorize action now. Never resume work, edit files, start jobs, fetch into the repo, rebase, push or force-push. Leave PRs, issues, watches and running resources alone. Do not message anyone, post comments, clean up, close anything or settle the thread.

## Choose the window

For context across conversations, point the user to `/recall`. Reserve `/pause-resume` for explicit requests to pause or continue work.

If the selected thread is missing from context, use the host's thread reader or call the Skill tool with "transcripts" to locate that session in this workspace. Ask for a link only if you cannot identify the thread.

For **since my last message**, start after the user's previous message. Notifications and agent reports do not reset the window. Check the current status of work mentioned since then. Recap only what changed, including results from agents. Give your recommendation on any decision still waiting on the user, even an earlier one. If nothing changed and nothing is pending, say so. Stop after this quick reply.

## Check what still needs doing

Read the user's original request and later corrections. Identify the outcome they wanted and how to tell whether they got it. Verify the thread's claims against live evidence. Skip repository checks for a conversation with no repository work.

1. **Local work.** Match the thread's branch to its checkout with `git worktree list`. In that worktree, inspect `git --no-optional-locks status --short --branch --untracked-files=all`, `git diff`, `git diff --cached` and relevant untracked files. If the checkout is gone, say so and use the surviving evidence.
2. **Remote work.** Use read-only host queries or `git ls-remote` to verify live refs. Check the issue and whether the PR is open, merged or closed. Identify the actual PR head, immediate base and repository default branch. For a stack, check the order, trunk and blocking layers. With no PR, identify the intended target and check for a published branch. Compare local HEAD with the remote head to separate unpushed commits from published work. Check CI for the current head, review decisions and unresolved comments.
3. **Does the change still fit?** Compare the proposed change with its immediate base. Inspect changes since divergence on the base and trunk. Check whether the original problem still exists on the target and default branch. Look for overlapping open PRs, merged fixes and reverts. Distinguish a proposed fix from one that landed. Trace changed APIs, callers and moved or removed code even if Git reports a clean merge. If the goal still matters but the approach is obsolete, name the smallest change that would work now.

Use the host's current files and diffs if local refs are stale. If evidence is missing, say which conclusion remains uncertain and recommend the smallest check that would settle it.

## Reply

Aim for a 15-second read. Lead with the original goal and whether it still needs work. Link the relevant PR or issue and say what changed, what remains local and which checks or reviews matter. Name up to three remaining tasks or blockers. Recommend one concrete next step, including doing nothing if the goal is met. Ask only for a decision the user alone can make, with your recommendation and the tradeoff.

Call the Skill tool with "humanizer" for the wording. Keep the brief in the reply and stop.
