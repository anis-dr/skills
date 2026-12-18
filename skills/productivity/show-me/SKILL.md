---
name: show-me
description: Help the user understand the current topic visually with concise diagrams, code-shape sketches, and focused HTML artifacts.
---

Call the Skill tool with "diagram-rules" first and apply it to every view below. Help the user understand the current topic of conversation visually. Skip the preamble and keep prose brief. Pick the smallest view that makes the key point clear.

Keep the format the user or calling skill chose. If another skill only needs a figure for a PDF, plan or message, choose a view that fits there and leave delivery to that skill. When the format is open, prefer an inline answer if the reader can see the point at a glance.

- Show logic or an algorithm as pseudocode:

```pseudo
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

```tsx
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

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic. Name the language after `diff` (`diff tsx`, `diff text`, `diff pseudo`) so renderers can highlight it, and change a line as a whole `-`/`+` pair, never as a hand-wrapped `+` continuation.

For a component change:

```diff tsx
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff text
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

```diff text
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

```diff pseudo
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
  const skillName = command.slice(1)
  return `use the ${skillName} skill`
}
```

### When HTML helps

Choose interactive HTML when changing an input or inspecting an intermediate state reveals why the result changes. A sequence diagram can show the order of two writes. To see why one update disappears, let the reader rewind to the two reads, turn on a lock and replay.

Use a still when seeing both states together is enough. HTML also works for a UI layout, an infographic, a short slide deck or a comparison that would crowd an inline view. For product views, match the product's colors, type, spacing and components. Use real labels and data.

For a standalone HTML answer, call the Skill tool with "folio" to build and verify one focused visual. Pass along the question, what the reader should see or try, and any requested output path. Keep all requested comparisons in the same file.

If "folio" isn't installed, write one self-contained HTML file at the requested path. If the user and caller left the location open, call the Skill tool with "scratchpad" and use `.scratchpad/<task>/`. Check the result on desktop and mobile, including the main interaction.

Open the finished HTML for the user and give them its path.

### Placement

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

Add a second view only if it answers a question the first leaves open.
