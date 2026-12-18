# A stacked PR conflicts only on GitHub

Use this when GitHub reports `CONFLICTING` or `DIRTY` even though the PR merges cleanly into its immediate base. Check whether an intermediate branch has fallen behind the stack trunk. A clean merge into that branch can hide a conflict with a change on the trunk.

## Reproduce the comparison

Read the [stack record](stacks.md#check-the-stack) to find the actual trunk. Use the PR's immediate base and head branch names for `base` and `head`. In this example the repository remote is `origin`.

```bash
gh pr view "$pr_url" --json mergeable,mergeStateStatus,baseRefName,headRefName
git fetch origin "$trunk" "$base" "$head"
git merge-tree --write-tree "origin/$base" "origin/$head"
git merge-base --is-ancestor "origin/$trunk" "origin/$base"
git merge-tree --write-tree --name-only --merge-base="origin/$trunk" "origin/$head" "origin/$base"
```

If the first merge conflicts, the conflict also exists locally. If the ancestry check exits 1, the base lacks trunk commits. Compare the final command's paths with GitHub's conflict list. This forced merge base is a diagnostic. Check the actual branch histories before choosing a resolution.

## Update the affected layers

For a diagnosis alone, report which layer first fell behind and stop. For a requested fix, update that branch against its parent in its own clean worktree, then propagate the change upward in order. Use the repository's merge policy or the [tracked stack rebase](stacks.md#locally-tracked-branches). Keep stack membership intact.

Resolve conflicts against both changes. For a Bun lockfile conflict, reconcile the manifests first, regenerate with `bun install --lockfile-only` and check the resulting dependency diff. Check for conflict markers, run the affected tests and compare each layer's diff before pushing. Verify GitHub's mergeability again once it finishes recomputing and refresh affected evidence.
