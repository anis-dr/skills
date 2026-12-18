# Bundled GitHub watcher

Use this fallback only when the host lacks a native PR watcher. From the target repository, set `watcher` to this skill's `scripts/watch-pr/watch-pr` and `pr` to the target PR number. The wrapper installs its Bun dependencies on first use.

```bash
bun "$watcher" --pr "$pr" --status-only --pretty
bun "$watcher" --pr "$pr" --stack --status-only
bun "$watcher" --pr "$pr"
```

Pick one command. For a read-only check without installed dependencies, use the GitHub reads below. Output is JSON by default, one object per line while waiting. Use `--pretty` for the PR, CI, Review and Merge table.

- Single mode follows one PR. `--stack` captures the order from [GitHub's stack record](https://docs.github.com/en/rest/pulls/stacks#list-pull-request-stacks). An empty list watches just that PR. A failed or malformed lookup is a query error. Recheck scope before acting on the result.
- For a confirmed queue, pass `--queued-stack --stack-prs 12,8,10` with the actual PR numbers bottom to top. Keep that list frozen across restarts. A sweep reports upper findings too. Only the lowest unmerged PR drives the queue. Read the new lowest layer again after each merge. Only use an explicit list for a manually specified queue or a verified stack. Omit `--stack-prs` to capture registered membership once. Watch a single PR to work on the lowest layer independently.
- `STATUS` is a snapshot. `READY` requires a fresh readiness check. Inspect `BLOCKER` for conflicts (2), unresolved threads (3), failed checks (4), a merge gate (6) or a query failure (7). `TIMEOUT` exits 5. Check the reason before restarting. Let the process handle `RETRY` and pending checks.
- Queued mode emits `QUEUE`, `WAITING`, `ADVANCE` and `COMPLETE`. A `merge-queue` wait means the lowest layer has no pending checks. It proves neither queue admission nor a merge. In drive mode stop the process and recheck that layer. During authorized shipping follow the queue through actual merges.

Without Bun, read the PR with `gh pr view`, including head, base, state, draft, review decision, merge status and check rollup. Read paginated GraphQL `reviewThreads` with `isResolved` and read discussion comments separately. In drive mode, use `gh pr checks --watch` for pending checks. Refresh the PR and conversations on return. If the host cannot observe a needed event, report the gap instead of claiming a watch is active.
