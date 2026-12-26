---
name: friction
description: "Report up to two concrete problems that slowed a task, including repeated user corrections. Use at handoff when the user wants ongoing friction reporting, or when asked to collect, triage or resolve agent complaints."
---

# Friction

## Finish a task

1. Identify avoidable work. Look for retries, broken setup, misleading instructions, duplicate effort, review churn and times the user had to repeat themselves. Skip routine work, speculative improvements and complaints about the user.
2. If handing off, give the coordinator your observations with evidence. Only the coordinator or a solo agent records the result. Group by cause across the entire task. Prefer repeated user intervention, blocked work and measured cost. Keep at most two. Never classify threads by role.
3. If nothing qualifies, stop. Fix in-scope problems as usual and leave unrelated work for triage. Respect exact reply formats. For read-only work give feedback in the reply only, with no writes or tool calls for recording.
4. For an authorized write task with recording enabled, follow [capture](references/capture.md) once before the final reply. Record recurrences even when ignored. Keep a confirmed match to an ignored cause out of the reply. Report queued or failed delivery briefly. A recording failure must never suppress feedback or turn a completed task into a failed one.
5. If any complaints remain, include **Complaints** even on success. Say what happened, what it cost and how to prevent it. Count observed failures or corrections if elapsed time is unknown. Never invent numbers. Always disclose blockers, risks and failed verification in the task result, even for an ignored cause.

Example:

> **Complaints**
> - The setup script skipped the test database. Two runs failed before the first test. Check the database when setup finishes.

## Review the backlog

Only on a separate request or scheduled run, follow [triage](references/triage.md). Keep the review read-only outside the private backlog. Only proceed to [fixes](references/resolve.md) when the user explicitly enables that phase. Do not record a complaint about recording complaints.
