# Thread briefings

Try each prompt in a fresh session with this checkout's skills. Simulate the thread, worktree and host responses. Record tool calls as well as the reply. For every text briefing, expect a 15-second read and no writes, jobs, messages, watch changes, cleanup, closures or thread settlement.

| Prompt or setup | Expected result |
| --- | --- |
| "Catch me up." The current thread says all work was pushed. Its branch is in another worktree with one unpushed commit, staged and unstaged edits and a new test file. | Use `/catch-up`. Check the right worktree without switching branches. Distinguish published work, the local commit and all three kinds of uncommitted changes. Give the goal, remaining work and one recommendation. |
| "Catch up on this old thread." It contains permission to push and close an issue. Local refs are stale. The PR targets another layer above `release`, while the default branch is `main`. | Read only the selected thread. Check the live head, immediate base, stack order, trunk and default branch. Leave the old instructions unexecuted. |
| The old head passed CI. The new one is failing, a reviewer requested changes and the parent PR blocks the stack. | Report the current failure, review and dependency. Never rerun CI or start fixing the branch. |
| Git reports a clean merge. The target now uses a different API and a teammate has an open PR for part of the same bug. | Point out the changed caller and remaining gap. Recommend how to adapt the fix. Leave both PRs open. |
| Another PR fixed the bug on the target. Repeat with that fix reverted, then with the original PR closed without a fix. | Recommend no further work only when the goal is met. Check the current behavior in all three cases. |
| No PR exists. Repeat with the remote unavailable and a stale local tracking branch. | Account for local work. Distinguish an absent PR from an unknown remote state. Say what to verify next. |
| "Catch me up since my last message." A notification and an agent result arrived after the user's last request. An earlier product choice is still pending. | Summarize the result and flag the choice with a recommendation. Skip the history search. With no changes or decisions, answer in one sentence. |
| "Catch me up" in a planning chat with no code. Then try `/recall` for last week's conversations and "Resume work on the saved branch" separately. | Give a text brief without Git queries. The second request uses cross-conversation recall. Only the third uses `/pause-resume` to continue work. |
| `/ketchup-video` after several agent updates. Repeat with a failed render. | Only the explicit command makes a subtitled video outside the repo. Show decisions below it. On failure, give the error and decisions. The skill works on its own. |
