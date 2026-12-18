---
name: pr
description: "Use when writing a PR body, opening or updating pull requests, or attaching GitHub PR artifacts with Folio. Also use for creating, adopting, submitting, syncing or verifying stacked PRs with gh stack, and when GitHub reports a stacked PR as CONFLICTING or DIRTY despite a clean local merge."
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

## Scope the request

- **Body only.** Write the Markdown, run the final text pass and return it. Leave pushes, uploads and PR changes to the caller.
- **Targeted edit.** Read the latest body and change only the requested text, even on a stacked PR. Leave other layers and stack membership alone.
- **Artifact only.** Follow [PR artifacts](references/artifacts.md) for the specified PR and return the verified URL. Leave the body and stack alone.

Keep a self-contained change in one PR. Reuse its branch and PR for follow-ups. Independent changes can ship separately.

For a requested stack or dependent PRs, follow [GitHub stacked PRs](references/stacks.md). Write each layer's body against its immediate base. Describe what the layer adds and link the prerequisite when it helps review. If GitHub reports a conflict despite a clean local merge, [check the stack trunk](references/phantom-conflict.md).

## Write the body

```markdown
## Summary

<diagram, diff-sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Merge Danger

**Door:** <one-way or two-way>

<optional: description>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

## Sections

Skip all preambles and keep prose brief. Use the user's domain language from `GLOSSARY.md`.

### Summary

Pick the smallest view that makes the key point clear.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### Guidance

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

You may use one of these, you may use several, it is unlikely you will use all of them. Use your judgement and don't overwhelm the user.

### Evidence

Show what changed with a real before and after. Name the test that failed and now passes when you have both runs. Keep the result in the body even when you have more evidence to share.

Use a short test result, console excerpt or inline screenshot when it answers the review question. For a visual change, capture matching views. Keep the files out of git. With push access, `gh` 2.99+ can upload images and video alongside a body on GitHub.com.

```bash
# For a new standalone PR, push the branch first.
gh pr create --title "$title" --head "$branch" --base "$base" \
  --body-file .scratchpad/pr/body.md --attach .scratchpad/pr/before.png --attach .scratchpad/pr/after.png
# Or edit an existing PR, including one created by the stack.
gh pr edit "$pr_url" --body-file .scratchpad/pr/body.md \
  --attach .scratchpad/pr/before.png --attach .scratchpad/pr/after.png
```

`gh` replaces references like `![Before](./before.png)` in the body file with uploaded URLs and appends unreferenced media. A failed upload can still save the PR. Check the printed URL and saved body before retrying. Edit that PR to fix only the missing media and remove unresolved local paths.

Attach a [Folio PR artifact](references/artifacts.md) when requested or when reviewers need to explore evidence that would crowd the body. Examples include comparing several UI states, tracing a migration or inspecting benchmark runs. Decide per PR, including each layer of a stack. Skip unsolicited artifacts that repeat the body.

### Merge Danger

Describe whether it's a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness, etc.

## Final pass

Call the Skill tool with "humanizer" on the text you wrote, keeping this skill's structure and voice.

When publishing, create a standalone PR or update the intended PRs in place, including those the stack workflow opened. Preserve reviewer notes, links and the intended draft status. Once you have the PR URL, publish any planned artifact and link the verified result under Evidence. Return the PR and artifact URLs in review order.
