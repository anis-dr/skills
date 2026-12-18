---
name: parallel-branches
description: "Use when fanning out independent code slices to parallel subagents that share one git worktree, where each slice lands on its own branch off a common base without checkouts and the branches become a linear gh stack."
---

# Parallel branches

Use when dispatching 2+ subagents to edit disjoint files in the same checkout and each slice must become its own stacked PR.

## Before dispatch

1. Push the base branch (for example `feature/helper-base`) and note its SHA as `BASE`.
2. Give every agent a distinct branch name and an explicit, disjoint file list. Name the shared files nobody may touch.
3. Tell them up front, before any collision report: **never run `git checkout`, `switch`, `stash` or `reset`** in the shared worktree, and commit only their own paths.

## Commit without moving HEAD (plumbing)

HEAD will be on whichever branch someone checked out first. Agents whose branch is not HEAD build their commit directly on `BASE`:

```bash
GIT_INDEX_FILE=/tmp/idx-$ME git read-tree $BASE
GIT_INDEX_FILE=/tmp/idx-$ME git add <my files>
tree=$(GIT_INDEX_FILE=/tmp/idx-$ME git write-tree)
c=$(git commit-tree $tree -p $BASE -m '<msg>')
git update-ref refs/heads/$MY_BRANCH $c
git push origin refs/heads/$MY_BRANCH
```

This skips the pre-commit hook, so each agent must run typecheck and tests itself. Every branch ends up parented on `BASE`, and no branch stacks on a sibling by accident.

## Publish the stack

After every agent finishes, compare each local branch with its pushed commit. Temporary indexes can leave unstaged edits in the shared checkout. Use a clean worktree for the handoff and leave those edits intact.

Call the Skill tool with "pr" and give it the trunk, base branch and sibling branches in review order. Have it rebase the branches into a chain locally, check the resulting diffs and run the full test suite on the top branch before publishing the stack.
