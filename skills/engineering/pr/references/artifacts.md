# GitHub PR artifacts

Use the PR's Artifacts tab for a review page. Keep ordinary images and video inline with the PR body's `--attach` option. GitHub Actions artifacts belong to workflow runs.

## Build the evidence

1. Read the target PR's URL, base and head commits from GitHub. Use the diff and evidence for those revisions, even if another branch is checked out. In a stack, put a comparison across layers on the PR where the combined result first works and label its scope.
2. Call the Skill tool with "folio" to **build a file**. Give it the review question and the actual evidence. Keep the editable source and self-contained HTML in `.scratchpad/<task>/`, out of git. Put the key result in the initial view so it reads without JavaScript.
3. Run Folio's `--verify` checks, exercise any controls and inspect the offline page. Check the bundled content for private data, secrets and machine paths before uploading. Publish only the verified HTML.

## Publish and check

Set `pr_url` to the full PR URL, `head_sha` to the full tested commit ID and `html` to the built `.html` file. Choose a stable name for this report, such as `Checkout comparison`. Check `gh pr-artifact list "$pr_url" --commit all` for your earlier versions. Skip a repeat upload if the same verified report is current.

Confirm the PR still has the base and head you reviewed. After a push or restack, recheck each affected comparison, rebuild changed evidence and publish for the new head under the same name. This adds a version to your artifact.

```bash
gh pr-artifact publish "$pr_url" "${html}#Checkout comparison" --commit "$head_sha"
```

Use the artifact number from the publish result to read it back on the same PR.

```bash
gh pr-artifact view "$pr_url" "$number" --json name,type,commitOid,url
```

Confirm the name and type `embedded_html`. Require `commitOid`, the tested SHA and the current PR head to match. If the comparison changed, refresh it before using the returned `url`. When editing Evidence, fetch the latest body first and keep the uploaded media URLs.

If Folio, the [extension](https://github.com/github/gh-pr-artifact) or [preview access](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts) is missing, or verification fails, report the blocker and give the user any verified local file separately. If writing the body, keep the evidence inline. Leave broken, stale and local links out of the PR.
