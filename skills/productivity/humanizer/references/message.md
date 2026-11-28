# Message branch

A message has one reader: a named person or channel, in a Slack message, ClickUp comment, email, or PR reply. Finish these steps in order, then run steps 1 to 4 of "How to work" in `SKILL.md` on what remains.

1. **Name the reader.** Write one line: who reads this, and what they already know. Take it from the thread or the user's request. When neither says what they know, treat them as outside the codebase. Done when the line names the reader and says whether they know the codebase.
2. **Keep what the reader acts on.** Keep a claim only when this reader needs it to act or decide. This overrides "Keep every supported claim" in `SKILL.md`: cut a true claim the reader does not need. Done when you can say, for each claim left, what the reader does or decides with it.
3. **Use the reader's words.** Use terms the reader has used or been told. For a reader outside the codebase, name what changed for them (the page, the feature, the date) where the draft has a file path, function name, or internal tool name. Mention hours spent or ticket mechanics only when the reader asked for them. Done when every term left is one this reader already has.
4. **Send how-it-works to a diagram.** When the reader needs to know how a system works, call the Skill tool with "show-me" for a diagram, and keep one sentence in the message that says what the diagram shows. Done when that sentence is the only place the message explains a mechanism.
5. **Fit five lines.** Count sentences and list items. Above five, cut the claim the reader needs least and count again, unless the user asked for a longer message. Done when the count is five or fewer, or the length the user asked for.
6. **List the cuts.** In every return mode, add one line below the message and outside it: `Cut: <each thing removed>`, so the user can ask for any of it back. Done when every claim cut in steps 2 to 5 is on that line.

In step 3 of "How to work", the cuts on that line are deliberate. Check every kept fact, name, number, and date against the draft as usual.
