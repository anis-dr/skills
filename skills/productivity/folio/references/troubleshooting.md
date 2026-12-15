# Build failures

Each failure prints `build: <message>` and exits with code 1. Where the source has a line, the message starts with `<file>:<line>:`.

| Condition | Message contains |
|---|---|
| No path given, a file that is not `.md` or `.svx`, or a file that cannot be read | `usage:`, `must be a .md or .svx file` or `cannot read` |
| Neither a `#` heading nor frontmatter `title` | `no title` |
| Frontmatter that is not a YAML mapping | `frontmatter must be a YAML mapping` or `frontmatter is not valid YAML` |
| `title`, `width`, `date`, `brand`, `eyebrow`, `lede` or `meta` that is not a string | `frontmatter "<key>" must be a string` |
| Invalid calendar date on a standard page | `frontmatter date must be a calendar date in YYYY-MM-DD form` |
| Invalid or unreadable logo on a standard page | `frontmatter logo must be a local SVG, PNG, WebP or JPEG path, or false` or `cannot read logo` |
| `width` outside `normal` and `wide` | `frontmatter width` |
| `stats` that is not a list | `frontmatter stats must be a list` |
| A card without `value` or `label`, or with an unknown `tone` | `frontmatter stats[n]` |
| `toc` outside `auto`, `true` and `false` | `frontmatter toc must be auto, true or false` |
| An unknown fenced div kind | `unknown fenced div kind` |
| A div inside a div | `fenced divs do not nest` |
| A `:::` with no open div, or an open div at the end of the file | `":::" closes nothing` or `unclosed` |
| A `steps` div without a numbered list | `"::: steps" needs a numbered list` |
| Two or more `here` pills in one `steps` div | `"::: steps" has n "here" pills` |
| A fence in a `files` div with no file path | `a fence in "::: files" needs a file path` |
| Two fences in one `files` div with the same path, at the second | `"<path>" is already a file of this "::: files"` |
| Prose or another block in a `files` div, at its line | `"::: files" holds only code fences` |
| A `diff`, `d2`, `read` or `math` fence in a `files` div | `fence is not a file` |
| An empty or invalid [equation](math.md) | `Empty equation` or the KaTeX error at the opening line |
| A display equation or `math` fence missing its closing delimiter | `unclosed display equation` or `unclosed math code fence` |
| A `files` div with fewer than two fences | `"::: files" holds n file(s); it needs two or more` |
| A `[@key]` citation with no bibliography | `citations need a bibliography: add <doc>.bib` |
| A citation whose key is not in the `.bib` file | `unknown citation "@key"` |
| A `.bib` entry that nothing cites, at its line in the `.bib` file | `source "key" is never cited` |
| A `.bib` file that does not parse | `bibliography does not parse:` and the parser's message |
| `bibliography` that is not a string, or names a file that does not exist | `frontmatter "bibliography" must be a string` or `cannot read bibliography` |
| A `diff` block without file headers, language or path | `needs a language or a file path` |
| A `diff` block whose hunks do not match their `@@` line counts | `diff does not parse` |
| A `\|md` label in a `d2` block | `d2 uses a \|md label` |
| A `d2` label that is not `#fig:<name>` | `is not #fig:<name>` |
| Two diagrams with the same label | `is already used at line` |
| A `[@fig:<name>]` with no diagram of that label | `unknown figure "@fig:<name>"` |
| A `d2` block that is never closed | `unclosed d2 code fence` |
| A `d2` block that does not compile, or no `d2` on the path | `d2 failed for the diagram` or `cannot find the` |
| A `d2` block with `vars` other than one `d2-legend` block | `a diagram declares no vars but its key` |
| A `vars` block whose braces never close | `the vars block is never closed` |
| A key entry over 4 words or with a full stop | `legend label "<label>" is not a short name` |
| A key entry drawn like nothing in the diagram, such as a class no node uses | `legend item "<label>" matches nothing in the diagram` |
| A `read` fence without a `#fig:<name>` label | `read fence has no figure label` |
| A `read` fence for a label no diagram has | `read fence names unknown figure "#fig:<name>"` |
| A second `read` fence for one figure | `already has a read fence at line` |
| A `read` fence with no steps | `read fence has no steps` |
| A read step without `: ` after its ids, at the step's line | `read step is not "ids: One short sentence."` |
| A read step with an empty id, such as `a, , b` | `read step has an empty id` |
| A read step id that names no node or edge of the diagram, at the step's line | `"<id>" is not in figure "#fig:<name>"` |
| A read step over 20 words or longer than one sentence | `read step is more than one short sentence` |
| A `.svx` document that is not valid Svelte, such as one with two `<script>` blocks | The Svelte message, such as `A component can have a single top-level <script>`, at its file, line and column |
| A `.svx` component that throws while the page prerenders, such as an undefined variable | `the page threw while prerendering`, with the error. It has no line. |

If the first run cannot install the app's dependencies, the build prints `bun install failed` with the app's folder.
