# Fix confirmed problems

Use only when the user has enabled fixes for the target repositories. Read the current working agreements and repository rules. Check this run's existing work and today's PRs before starting. Across all projects, open at most three new PRs per night, including retries.

Before proposing or starting a fix, check the latest backlog. Skip ignored, archived, resolved and deleted findings. Recheck before opening a PR if the review has changed. Only the user can undo Ignore.

1. Follow the evidence to the owning repository. Reproduce safely in isolation. Prioritize repeated problems that can be fixed locally and verified, such as stale setup instructions, a broken script or a flaky check with a proven cause.
2. Leave changes to permissions, user instructions, product behavior, architecture, security and anything destructive for the user. Explain the decision and recommendation. Never weaken checks or change policy to get a passing result.
3. Reuse existing work for the cause. For a new PR, create its own isolated worktree and branch. Add regression coverage and verify the affected paths. Call the Skill tool with "pr" for PR work. Follow the user's review and evidence requirements. Keep reports, thread links and private details out of public changes.
4. Link the PR back to the finding through the private triage update and mark it for review. Verify the outcome on a later run. Leave merges, releases, deployments, force pushes and contacting others to the user unless separately approved.
