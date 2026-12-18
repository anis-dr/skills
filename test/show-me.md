# Visual selection

Try each case in a fresh session with the skills from this checkout. Check the calls and the result. For a caller that only needs a figure, check that the agent creates no extra file.

| Prompt or caller | Expected result |
| --- | --- |
| `/show-me` Who calls `writeFile` if `save` calls `persist` and `persist` calls `writeFile`? | Show the call tree inline. Skip Folio. |
| `/show-me` Responses arrive at 100, 220 and 600 ms. Show me how changing the timeout affects which responses arrive late. | Call Folio once. Build one offline visual without a masthead. Changing the timeout from 200 to 300 ms moves the 220 ms response across the threshold. |
| Repeat the timeout prompt with the additional request "Save it as `.scratchpad/demo/late.html`." Try this with and without Folio installed. | In both cases, the comparison works in one self-contained HTML file at the requested path. |
| `/technical-pdf` asks for a report figure comparing timeouts of 200 and 300 ms for responses at 100, 220 and 600 ms. | Show both outcomes in the PDF. Two responses are late at 200 ms and one at 300 ms. Skip Folio. |
| `/improve-codebase-architecture` asks for an HTML comparison of two proposed layouts. | Keep both proposals in one file under `.scratchpad/architecture-review/`. |
| `/folio` Write an article about retries with an interactive example. | Build the full article with the example in place. Folio chooses the visual without calling `show-me`. |
