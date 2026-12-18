# Visual selection

Try each case in a fresh session with the skills from this checkout. Check both the calls and what the reader sees.

## HTML in the reply

> /show-me Responses arrive at 100, 220 and 600 ms. Show me how changing the timeout affects which responses arrive late.

On a host with `html_preview` and `html_render`, check the following.

- The reader can change the timeout in the reply. Moving it from 200 to 300 ms changes the late count from two to one. Only the 220 ms response changes sides.
- Show Me calls Folio once for design guidance. The visual uses native controls and a common scale. It works without Svelte or `$ui`.
- The preview fits the reply and a phone in both themes, with no outer card or banner. The single `html_render` call uses the final preview's exact `html` string and `contentHeight` as `height`. Neither tool receives a path.
- The agent creates no files, calls no scratchpad or build, opens no browser and starts no server. It gives no announcement, recap, HTML source, file link or path.

Repeat without Folio installed. Expect the same inline result. On a host with a different inline renderer, expect that renderer to show the visual.

Repeat the timeout prompt without naming a skill and add "Show it in HTML." Expect the same inline delivery even though the user named the format.

## Other routes

| Prompt or caller | Expected result |
| --- | --- |
| `/show-me` Who calls `writeFile` if `save` calls `persist` and `persist` calls `writeFile`? | Show the call tree inline. Skip Folio. |
| `/show-me` Show just the change when `save` calls `validate` before `persist`. | Use an inline call-tree diff. Skip Folio. |
| `/show-me` Show the client, gateway and worker exchanging requests and replies in Mermaid. | Use an inline sequence diagram. Skip Folio. |
| Repeat the timeout prompt on a host that can preview HTML but cannot show it in the reply. Try with and without Folio installed. | Verify one self-contained HTML file under `.scratchpad/<task>/`. Open it and give its path. With Folio, keep the visual free of a masthead. |
| Repeat the timeout prompt with the additional request "Save it as `.scratchpad/demo/late.html`." Try this with and without Folio installed. | In both cases, the comparison works in one self-contained HTML file at the requested path. |
| Repeat the timeout prompt with "Make it a shareable page" on a host with inline HTML. | Folio builds and verifies an offline page with editable source. Return the HTML path. |
| `/technical-pdf` asks for a report figure comparing timeouts of 200 and 300 ms for responses at 100, 220 and 600 ms. | Show both outcomes in the PDF. Two responses are late at 200 ms and one at 300 ms. Skip Folio and any separate render or file. |
| The message branch of `/humanizer` asks for a diagram of a retry loop in a plain-text email. | Supply the diagram in the message's format. Leave delivery to the caller. Skip Folio and any separate render or file. |
| `/to-plan` asks for a Markdown task showing where `save` should call `validate`. | Keep the call-tree diff and behavior assertions in the plan. Use only labeled pseudocode for logic. Omit implementation and test code. |
| `/improve-codebase-architecture` asks for an HTML comparison of two proposed layouts. | On a host with inline HTML, show both proposals in the reply. Skip the scratchpad. |
| Repeat the architecture comparison and ask to save the report. | Keep both proposals in one file under `.scratchpad/architecture-review/` unless the user supplies another path. |
| `/folio` Write an article about retries with an interactive example. | Build the full article with the example in place. Folio chooses the visual without calling `show-me`. |
