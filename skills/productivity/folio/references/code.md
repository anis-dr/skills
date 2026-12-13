# Code blocks

A fenced block in a language that Shiki knows, such as `ts`, `bash`, `yaml`, `json` or `markdown`, is highlighted at build time by Pierre. It renders as a `<diffs-container>` with the highlighted code in a declarative shadow root, so it needs no script. Long lines wrap.

Two more fence names render the same way, for content that is not code in a real language:

| Fence | Use it for | Highlighting |
|---|---|---|
| ` ```pseudo ` | Logic and algorithms written as pseudocode | Keywords, constants, calls, strings, numbers, comments and operators. Other words stay plain. |
| ` ```text ` | File trees and call trees | None |

The `pseudo` grammar is part of this skill, in `app/src/lib/pseudo.ts`. Its keywords are `if`, `else`, `elif`, `then`, `for`, `each`, `in`, `while`, `until`, `return`, `break`, `continue`, `on`, `when`, `await`, `async`, `try`, `catch`, `finally`, `throw`, `and`, `or`, `not`, `is`, `new`, `emit`, `call`, `let`, `set`, `match`, `case` and `end`. Its constants are `true`, `false`, `null`, `none` and `nil`. A word directly before `(` is a call. A comment starts with `#` or `//`.

```pseudo
on(save)
  if content is unchanged
    return cached result
  write new content
  invalidate cache
```

Any other block, including one with no language, renders as `<pre data-lang="<lang>"><code>`. The language shows as a small label on the block.

## Several files

Use `::: files` to show related files in a single viewer. Put the file the reader needs first at the top.

````markdown
::: files
```ts src/size.ts
export const area = (w: number, h: number) => w * h;
```
```ts src/export.ts
import { area } from "./size";
export const pixels = area(1200, 800);
```
:::
````

- **Every fence needs a path.** The path follows the language (` ```ts src/agent.ts `), or stands alone when its extension names the language (` ```src/agent.ts `). Each path appears once per block.
- **Only code fences.** Prose, a `diff`, a `d2` or a `read` fence inside the div fails the build. Put the explanation before or after the block.
- Switching files keeps the viewer height stable. Long files scroll inside the frame. Without JavaScript all the files stack in the same pane. Print shows them in full.

## Diffs

A `diff` fenced block renders with Pierre too, as added and removed rows with line numbers and syntax highlighting. Five rules decide what it shows.

- **A bare hunk names its language.** A block without git file headers (`diff --git` or `---`) must name a language or a file path after `diff`. With a language, the block has no file header. With a path, the path is the header and its extension picks the language.
- **`pseudo` and `text` work after `diff` too.** ` ```diff pseudo ` highlights a change to pseudocode. ` ```diff text ` shows a change to a file tree or a call tree with no highlighting. A path that ends in `.pseudo` picks `pseudo`.
- **A changed line is a pair of whole lines.** Pierre parses every diff line as real code. Write the old line whole after `-` and the new line whole after `+`. Do not wrap a long `+` line onto a second `+` line by hand: Pierre reads the second line as a new line of code.
- **`split` shows two columns.** Add the word `split` after the language or path. Without it the diff is unified.
- **Two or more files become a switch.** Paste the output of `git diff`. When it holds two or more files, the block becomes one framed diff with a unified and split switch above it. The switch needs JavaScript; without it the diff stays unified. It hydrates the page, as a diagram's key and read steps do.

```diff src/export.ts split
-const pixels = width * width;
+const pixels = width * height;
```

```diff pseudo
 on(save)
+  if content is unchanged
+    return cached result
   write new content
+  invalidate cache
```

The page ships only the grammars its switches use. A page with no switch ships no highlighter at all.
