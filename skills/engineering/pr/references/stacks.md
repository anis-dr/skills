# GitHub stacked PRs

Use a stack for a series of PRs that build on one another in the same repository. The bottom PR targets the **trunk**, which can be a release branch. Each higher PR targets the branch below it. Review that incremental diff. GitHub applies the trunk's branch rules to every layer.

## Check the stack

Chained bases alone do not establish GitHub stack membership. Read [GitHub's stack record](https://docs.github.com/en/rest/pulls/stacks#list-pull-request-stacks) for each candidate PR before changing a stack. Set `repo` to `OWNER/REPO` and `pr` to a PR number.

```bash
gh api "repos/$repo/stacks?pull_request=$pr" \
  --jq '.[] | {number, trunk: .base.ref, prs: [.pull_requests[].number]}'
```

- Check the stack number, trunk and complete bottom-to-top PR order. A successful empty list means no membership. If the query fails or the stack conflicts with the request, stop before changing any PRs and report why.
- For verification alone, report the result and stop. Skip registration if the intended stack already exists. To extend a stack, include all members in their existing order. Linking cannot remove a PR.

## Prepare the layers

Check `gh stack --help`. If missing, install with `gh extension install github/gh-stack` only with approval. Fetch the actual trunk. Resolve any unrelated commits or divergence in the bottom diff against the remote trunk before publishing. Check each remaining diff against its parent. If the top branch is empty, report it and add it after its first commit. Registration needs at least two PRs.

Reuse existing PRs. Preserve their descriptions, changesets and draft status. Use `--open` only when **all** PRs should be ready, including any existing drafts. For a mix, mark just the intended PRs ready.

## Existing PRs or separate worktrees

Push each branch normally from its worktree as needed. Open missing PRs bottom to top with the bodies you prepared. Check membership again in case the host registered them on creation.

If registration is still needed, check the intended bases because `link` can retarget PRs. Run it in the target repository with all PR URLs in order. Passing URLs avoids pushing branches or creating duplicate PRs.

```bash
gh stack link --base "$trunk" "$bottom_pr_url" "$top_pr_url"
```

This registers the stack on GitHub without local tracking. Continue with [verification](#verify-after-publishing).

## Locally tracked branches

Start in a clean worktree. Check `git status --porcelain` before switching or rebasing branches. Preserve any pending edits in their original worktree.

For a tracked stack, check `gh stack view --short` and `gh stack view --json` on a member branch. Compare `trunk` and the full ordered list of `branches[].name` with the requested stack before any stack-wide change, including rebase, submit, push or sync. Stop on an unexpected layer, even if it has no PR yet. Repeat the check after changing the local stack.

Fast-forward the local trunk to the remote before initializing. Skip initialization for a matching tracked stack.

- For a new stack, run `gh stack init --base "$trunk" "$bottom"`. Commit each layer before adding the next with `gh stack add "$next"`.
- To adopt branches, pass them to `gh stack init --base "$trunk" "$bottom" "$top"` in order. For sibling branches that must form a stack, run `gh stack rebase` locally, confirm each parent is an ancestor of its child and retest before publishing.
- After changing a lower branch, run `gh stack rebase --upstack` there to update the layers above it. Check the affected diffs and rerun their tests.

`gh stack submit`, `gh stack push` and `gh stack sync` use force-with-lease. Use the PR URL workflow for ordinary pushes. Get explicit approval before force-pushing or disabling auto-merge, which `submit` can do for existing PRs.

When authorized, `gh stack submit --auto` pushes branches, creates missing PRs as drafts and registers the stack. Add `--open` for a ready stack. Check the generated titles and replace placeholder descriptions with each layer's body. Reserve `gh stack sync` for reconciling local and remote changes. It can rebase and push the whole stack.

## Verify after publishing

Repeat the [stack check](#check-the-stack) on GitHub. Check each PR's base, head and draft status. Report any missing PR or mismatch, even when the command succeeded. Recheck [artifacts](artifacts.md) for each changed diff or head. If a PR shows a conflict despite a clean local merge, [check the trunk](phantom-conflict.md).
