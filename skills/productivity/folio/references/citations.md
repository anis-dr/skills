# Citations

See [the incident report](../assets/showcase/recovery.svx) and its [bibliography](../assets/showcase/recovery.bib). Use real source titles, dates and paths. A link to the evidence in the sentence can suffice for a single source.

Sources live in a BibTeX file beside the document, and the prose cites them where a claim is made. The build numbers the sources in the order they are first cited and adds a Sources section at the end of the page, before any `::: footer`.

```bibtex
@online{aws,
  author = {Marc Brooker},
  title = {Exponential Backoff And Jitter},
  organization = {{AWS Architecture Blog}},
  year = {2015},
  url = {https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/},
  urldate = {2026-12-09},
  note = {Introduces full jitter and equal jitter to break synchronized retry storms.},
}

@software{backoff,
  title = {Retry simulator},
  organization = {folio skill},
  path = {assets/showcase/RetryLab.svelte},
  urldate = {2026-12-09},
  note = {Each client can retry five times. The simulation counts requests in half-second intervals and stops at 16 seconds.},
}
```

````markdown
The trace ends after 16 seconds [@backoff].
Full jitter draws a delay from the entire window [@aws].
````

| Part | Rule |
|---|---|
| File | `<doc>.bib` beside the document, with the same name: `recovery.bib` for `recovery.svx`. Frontmatter `bibliography: <path>` points elsewhere, relative to the document. |
| Citation | `[@key]` for one source, `[@a; @b]` for several. In inline code or a fenced block it stays text. |
| Numbers | Each source gets the next number when it is first cited. `[@a]` renders as `[1]`; `[@a; @b]` renders as `[1][2]`, each marker its own link, in number order. |
| Every entry is cited | An entry that nothing cites fails the build. A `.bib` file in a document without citations must be empty. |
| No section | A document without citations gets no Sources section. |

Entry types are `@online` for a web page, `@software` for code, `@misc`, `@article` and `@book`. Any other type renders like `@misc`. Every type uses the same format, so pick the one that names the source best.

| Field | Renders as |
|---|---|
| `title` | The title in `<strong>`, linked when `url` is set |
| `author` | The names after the title. Write an organisation in double braces: `{{AWS Architecture Blog}}`. |
| `organization`, `publisher`, `howpublished` | After the title, when there is no `author` |
| `date` or `year` | After the author |
| `path` | A repo-relative code path in `<code>` |
| `version` | The commit or release the source was read at: "at `4f2c9a1`" |
| `url` | The link on the title |
| `urldate` | The day you read it, written `2026-10-21`: "Read 21 Oct 2026." |
| `note` | What the source supports, as a short sentence |

A missing field is left out. Field text is TeX: `\texttt{x}` renders as code, `--` as a dash and `~` as a space, so write `\textasciitilde{}` for a tilde in a note. `path`, `version` and `url` are read as typed.

The Sources heading is in the table of contents like any other `##` heading. Each entry ends with a `Cited in:` line that links back to each citation: a name is the nearest `##` heading above that citation, and further citations under the same heading appear as small numerals.
