---
name: show-me
description: Explain the current topic in the reply with diagrams, code sketches or interactive HTML. Use when the user wants to see how something works, compare states or try an input.
---

Call the Skill tool with "diagram-rules" first and apply it to every view below. Help the user understand the current topic of conversation visually. Skip the preamble and keep prose brief. Pick the smallest view that makes the key point clear.

Keep the format the user or calling skill chose. If a caller only needs a figure for a report, plan or message, return it in that format. Leave delivery to the caller and skip any separate render or file.

For executor plans, keep the call trees and behavior assertions. Sketch logic only as labeled pseudocode and omit implementation and test code.

When the format is open, use a Markdown view below if it answers the question at a glance.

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

Use a still when seeing both states together is enough. HTML also works for a UI layout, an infographic, a short slide deck or a comparison that would crowd a Markdown reply. For product views, match the product's colors, type, spacing and components. Use real labels and data. Keep related comparisons in one view.

Render HTML directly in the reply by default. Use [a file](#html-file) only when the user requests a page or file, the caller requires a file, or the host cannot display self-contained HTML in the reply.

#### Inline HTML

Call the Skill tool with "folio" for inline design guidance only. Pass the question and what the reader should see or try. If "folio" is unavailable, continue inline.

Compose one self-contained HTML string with inline styles and scripts. Use the viewer's theme variables for colors and fonts, such as `--foreground`, `--chart-1` and `--font-sans` where available. Leave `html`, `body` and the outer element transparent, without a card, border, banner or side padding. Use fluid widths, fixed chart heights in pixels and local horizontal scrolling for wide tables. Let content set the height. Avoid viewport heights and full-height roots.

Use the host's inline renderer. If it offers `html_preview` and `html_render`, use both in order.

1. Call `html_preview` with `html`. Check the image and console at reply and phone widths in both themes. Fix any issues and preview the final version at reply width in the viewer's theme.
2. Call `html_render` once with a short `title`, the same `html` string and the final preview's `contentHeight` as `height`. Only this step shows the visual to the reader.

Skip files, scratchpad, builds, browsers and servers throughout this route. Do not announce or repeat the visual, paste its source, or give a file link or path.

#### HTML file

Call the Skill tool with "folio" to build and verify one self-contained page. Pass the question, what the reader should see or try, and any requested output path.

If "folio" isn't installed, write one self-contained HTML file at the requested path. If the user and caller left the location open, call the Skill tool with "scratchpad" and use `.scratchpad/<task>/`. Check the result on desktop and mobile, including the main interaction.

Open the finished HTML for the user and give them its path.

### Placement

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

Add a second view only if it answers a question the first leaves open.
