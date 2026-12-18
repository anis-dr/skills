# Ship

Use only for an explicit request to ship, land or merge. Confirm the repository, intended target branch and exactly which PRs the user authorized. Approval for one PR does not extend to other layers.

## Verify the proposed merge

1. Call the Skill tool with "pr" for stack verification only. Check the registered order, trunk, open members, heads and immediate bases. If the user names an upper layer, account for every open PR below it. Stop before including anything outside the approved set.
2. Have an independent verifier for each PR run the change against its immediate parent. Call the Skill tool with "verify-this" and, for interactive changes, "control-ui" or "control-cli" as appropriate. Return the evidence, tested revisions and `PASS`, `PASS+NOTES` or `FAIL` to the coordinator. Keep verdicts in the handback. If authorized to post, call the Skill tool with "pr" in comment mode.
3. Starting at the lowest unmerged layer, stop at the first PR without a passing verdict, current checks, required approvals and a clear merge gate. The last eligible PR is the ceiling. Respect a request to land the whole group together. A failed prerequisite blocks everything above it.
4. Immediately before merging, compare the order, trunk, bases and heads with what was verified. A matching patch ID can help explain rewritten commits but cannot prove that a new base behaves the same. Recheck changed diffs, callers and any affected tests. Stop on unexpected drift, a missing verdict or a required rebase.

## Merge and confirm

- **Standalone PR.** Confirm the intended base. Use the host's merge tool with the verified head SHA, or `gh pr merge "$pr_url" --squash --match-head-commit "$head_sha"` where squash is permitted. Never merge a manually chained PR into its parent when the user expects it on trunk.
- **Registered stack.** Use a [GitHub stack merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-stacked-pull-requests) up to the verified ceiling. With `pull_request_merge`, specify the repo, ceiling PR number, `expectedHeadSha` and `stack: true`. Otherwise use the interactive `gh stack merge` picker and check the displayed trunk, included PRs, method and ceiling before confirming. A bare number may name a stack before a PR. A noninteractive default can include the entire stack. If the exact selection cannot be verified, stop.
- **Pending merge.** Read the result back. A queued or auto-merge request is still pending. Use auto-merge only when explicitly authorized, since it can land later pushes. Follow the watch lifecycle in the main skill until the authorized PRs merge or need attention. On a changed head or queue ejection, reassess before any retry.
- **After a merge.** Verify every included PR actually merged and that the intended changes reached the target. GitHub automatically rebases the next registered layer onto the trunk. Read back its new base, head and membership. Never manually retarget or force-push the remaining layers. Report unexpected topology or a stalled update. Stop at the authorized ceiling.

Return links, tested revisions, independent verdicts, what landed, how you confirmed it and any remaining blocker.
