---
name: friction
description: "Report up to two unresolved problems that slowed a task, including repeated user corrections. Use at handoff when the user wants ongoing friction reporting, or when asked to collect, triage or resolve agent complaints."
---

# Friction

## Finish a task

1. Identify avoidable work. Look for retries, broken setup, misleading instructions, duplicate effort, review churn and times the user had to repeat themselves. Skip routine work, speculative improvements and complaints about the user.
2. Fix in-scope problems as usual. At handoff, skip any cause fixed and verified during the task. Mention a relevant fix in the task result. A retry that passes without a change, a workaround or an unverified fix leaves the cause open.
3. Hand remaining observations and evidence to the coordinator. Only the coordinator or a solo agent records complaints. Group by cause across the entire task and recheck what still needs work before choosing up to two. Prioritize repeated user intervention, blocked work and measured cost. Never classify threads by role.
4. If nothing remains, skip capture and the complaints section. Respect exact reply formats. Keep read-only feedback in the reply only.
5. For an authorized write task with recording enabled, follow [capture](references/capture.md) once before the final reply. Record unresolved recurrences even when ignored. Keep a confirmed match to an ignored cause out of the reply. Report queued or failed delivery briefly. A recording failure must never suppress feedback or turn a completed task into a failed one.
6. If any complaints remain, include **Complaints** even on success. Say what happened, what it cost and how to prevent it. Count observed failures or corrections if elapsed time is unknown. Never invent numbers. Always disclose blockers, risks and failed verification in the task result, even for an ignored cause.

Example:

> **Complaints**
> - The setup script skipped the test database. Two runs failed before the first test. Check the database when setup finishes.

## Review the backlog

Only on a separate request or scheduled run, follow [triage](references/triage.md). Keep the review read-only outside the private backlog. Only proceed to [fixes](references/resolve.md) when the user explicitly enables that phase. Do not record a complaint about recording complaints.
