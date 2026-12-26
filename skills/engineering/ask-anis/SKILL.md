---
name: ask-anis
description: Ask which skill or flow fits your situation. A router over the skills in this repo.
disable-model-invocation: true
---

# Ask Anis

You don't remember every skill, so ask. The flows below come from Matt Pocock's `ask-matt`; the sections after them map the rest of this repo.

Before stating what a skill does or recommending a step be skipped, read that skill's SKILL.md: the summaries here are for orientation only.

A **flow** is a path through the skills. Most paths run along one **main flow**, and two **on-ramps** merge onto it. Everything else is standalone, or a vocabulary layer that runs underneath.

## The main flow: idea → ship

The route most work travels. You have an idea and want it built.

1. **`/grill-with-docs`** sharpens the idea by interview. Start here whenever you are **working in a working directory**: it's stateful, retaining what it learns in `GLOSSARY.md` and ADRs. (No working directory? Use `/grill-me` instead, covered under Standalone. Both run the same `/grilling` primitive; `grill-with-docs` is the one that leaves a paper trail, which makes it the better of the two whenever a repo is there to leave it in.)
2. **Branch: can you settle every question in conversation?** If a question needs a runnable answer (state, business logic, a UI you have to see), detour through a prototype, bridged by **`/handoff`** in both directions (a prototype lives in its own directory, which is exactly what `/handoff` is for; see Phase boundaries):
   - **`/handoff`** out, then open a fresh session against that file,
   - **`/prototype`** to answer the question with throwaway code,
   - **`/handoff`** back what you learned, and reference it from the original idea thread.
3. **Branch: is this a multi-session build?**
   - **Yes** → **`/to-spec`** (turn the thread into a spec), then **`/to-tickets`** to split it into tracer-bullet tickets, each declaring its **blocking edges**. Then work the tickets one of two ways:
     - **`/implement`** per ticket, **`/clear`ing context between each one**. On a local tracker that's one file per ticket under `.issues/<feature>/issues/`, worked blockers-first by hand; on a real tracker the edges become native blocking links, so any ticket whose blockers are done can be grabbed. Each ticket is self-contained, so the last one's context is disposable.
     - **`/implement-spec`** for the whole spec in one run. It reads the tickets as a **task graph**, runs implementer subagents across the ready **frontier** in parallel, and lands everything on one **integration branch**. Reach for it when you'd rather orchestrate the build than drive each ticket yourself.
   - **No** → **`/implement`** right here, in the same context window.

   Either way, the code gets built by driving **`/tdd`** (one red-green slice at a time) and closes out with **`/code-review`**, a two-axis review (Standards + Spec) of the diff. `/implement` runs both per ticket; `/implement-spec`'s implementers each drive `/tdd`, and it runs one `/code-review` over the integration branch. Reach for **`/tdd`** on its own when you just want to build a concrete behaviour test-first without a full spec, and **`/code-review`** on its own whenever you want to review a branch or PR against a fixed point.

   **`/pr`** writes the summary, before-and-after evidence and merge risk for each pull request. It stacks dependent PRs on GitHub and uses **`/folio`** for HTML artifacts when reviewers need more detail than fits in the body.

4. **`/retro`** closes the loop. After a build, and especially one that went sideways, it looks back over the session and suggests changes to the agent's **environment**, not the code: navigation pointers, automated checks, the coding standards `/code-review` enforces, steering files, tooling. Mechanical mistakes become deterministic checks; judgement calls become coding standards. The next build then starts from a better environment.

   **`/reflect`** is its sibling for skills: it reads the session's transcript, and each durable lesson becomes an edit to a skill the session used, applied after you approve. `/retro` fixes the repo's environment, `/reflect` fixes the skills; each hands the other's findings back to you.

   **`/friction`** reports up to two concrete slowdowns at handoff. With recording enabled, a separate review groups repeated problems by cause.

   **`/omp-session-retro`** does both over days or months of sessions across omp, Claude Code, Codex, Cursor and pi: one report with environment findings and skill findings kept apart.

### Context hygiene

Keep steps 1–3 in **one unbroken context window** (don't compact or clear until after `/to-tickets`) so the grilling, spec, and tickets all build on the same thinking. Each `/implement` then starts fresh, working from the ticket. Run `/retro` in the session it's looking back on, before you clear; after clearing, point it at that session's log instead.

The limit on this is the **[smart zone](https://www.aihero.dev/ai-coding-dictionary/smart-zone)**: the window (~150k tokens on state-of-the-art models) within which the model still reasons sharply. If a session approaches it before `/to-tickets`, don't push on degraded; `/compact` at the nearest phase boundary and carry on (see Phase boundaries).

## On-ramps

A starting situation that generates work, then merges onto the main flow.

- **Bugs and requests piling up** → **`/triage`**. It moves issues through triage roles and produces agent-ready issues, which **`/implement`** later picks up.

  Triage is only for issues **you didn't create**: bug reports, incoming feature requests, anything that arrives raw. Tickets that `/to-tickets` produced are already agent-ready, so **don't triage them**.

- **Something's broken** → **`/diagnosing-bugs`**. For the hard ones: the bug that resists a first glance, the intermittent flake, the regression that crept in between two known-good states. It refuses to theorise until it has a **tight feedback loop** (one command that already goes red on *this* bug), then fixes with a regression test. Once the fix is in, run **`/retro`** in the same session to ask what would have prevented the bug; where the real finding is that there's no good seam to lock it down, that's a job for **`/improve-codebase-architecture`**.

- **A huge, foggy effort: a greenfield project or a huge feature build, too big for one session** → **`/wayfinder`**, the most cognitively demanding flow here. When the way from here to the destination isn't visible yet, it charts a **shared map** of **decision tickets** on the issue tracker and resolves them one at a time, producing **decisions, not deliverables**, until the fog is pushed back and the way is clear. Where **`/grill-with-docs`** sharpens an idea you can hold in one session, wayfinder is for the idea you can't, and it's slower and denser, so save it for exactly that, never a well-scoped feature.

  When the map clears, **it hands off, it doesn't build**: merge onto the main flow at **`/to-spec`**, which collapses the map's linked decisions into a buildable plan, then `/to-tickets` and `/implement` as usual. Looping the map straight into `/implement` skips that collapse and throws the linked detail away, so go straight to `/implement` only when the effort turned out genuinely small.

## Codebase health

Not feature work, just upkeep.

- **`/improve-codebase-architecture`** runs whenever you have a spare moment to keep the codebase good for agents to operate in. It surfaces **deepening opportunities**; picking one _generates an idea_ you can take into the main flow at `/grill-with-docs`. It's the survey that finds the candidates; **`/codebase-design`** (below) is the bench you design the chosen one on.
- **`/correct`** finds the mistakes agents keep repeating in this repo and makes each one impossible: architecture first, then types, a lint whose error names the fix, a test, and docs last, each proven on a real past mistake. Run it each time you correct the agent. User-invoked.

## Vocabulary underneath

Two model-invoked references that run *beneath* the other skills, each the single source of truth for its vocabulary. Reach for them directly when the **words**, not the process, are the problem; or let the skills above pull them in.

- **`/domain-modeling`**: sharpen the project's *domain* language: challenge a fuzzy term, resolve an overloaded word ("account" doing three jobs), record a hard-to-reverse decision as an ADR. It's the active discipline `/grill-with-docs` drives to keep `GLOSSARY.md` a clean glossary.
- **`/codebase-design`** is the deep-module vocabulary (module, interface, depth, seam, adapter, leverage, locality) for designing a module's *shape*: a lot of behaviour behind a small interface at a clean seam. `/tdd` and `/improve-codebase-architecture` both speak it.

## Phase boundaries

A **phase** is a chunk of work inside a session: the grilling, the implementation, the QA. At the **boundary** between two of them you have five options, and picking between them is the fuzziest decision in this whole map:

- **Continue**: stay put. Costs nothing, loses nothing.
- **`/clear`**: empty the window, when nothing here matters to what's next.
- **`/handoff`** writes a portable markdown file. Narrow: only for a **new harness**, a **new directory**, a **colleague**, or forking a side task **mid-phase**. What it buys is portability.
- **Subagent**: send a tightly-scoped task to its own window and get a report back.
- **`/compact`** compresses this context and seeds a fresh session with it. The **default**, at the bottom of the tree rather than the first reach.

Read [PHASE-BOUNDARIES.md](PHASE-BOUNDARIES.md) for the ordered tree: the five questions, the reasoning behind each branch, and why the primary-source cost makes **Continue** the one to rule out first. Make the decision **at** a boundary; mid-phase, continue or split the rest into subagents.

## Understand and design

Before you change code you don't know, or when the shape of new code is the hard part.

- **`/how`** explains how a subsystem works: runtime flow, ownership, where things live. Reach for it before changing code you haven't traced.
- **`/why`** finds out why code is the way it is from the record: the commits and PR discussions behind it, and other sources when that trail is thin. It cites what the authors wrote and marks its own guesses.
- **`/architect`** sketches types, signatures and module structure before code, then stays in the loop while implementation fills in. For a large or contested design it hands the sketch back to you: run `/arena`.
- **`/arena`** runs N candidates at the same task on different models, picks a base, and grafts the strongest parts of the others into it. Use it when one attempt would lock in the wrong shape.
- **`/principles`** is the set of engineering principles every design, plan, implementation, debugging session and review loads first (laziness, foundational thinking, boundaries, idempotence, proving work). Model-invoked: the workflow skills call it.
- **`/typescript-best-practices`** loads whenever you read or edit `.ts` or `.tsx` files.

## Review

- **`/interrogate`**: several reviewers on different model families challenge a change from independent angles. Heavier than `/code-review`; reach for it before shipping something you can't afford to get wrong.
- **`/blast-radius`** looks past the diff for what a change could break elsewhere, and proves the one fact it's safe because of by running real code.
- **`/deslop`** strips AI-generated slop from code and tidies its style.
- **`/no-comments`** sends a comment-hating subagent through the diff, then fixes the workarounds it flags at the root and offers a type, test or lint for each constraint a comment claimed. User-invoked.

## Verify

- **`/verify-this`** checks one claim with fresh local evidence: baseline, treatment, and a VERIFIED, NOT VERIFIED or INCONCLUSIVE verdict.
- **`/control-ui`** and **`/control-cli`** build or reuse a local harness that drives a web, IDE or Electron UI, or an interactive CLI, and captures the evidence.
- **`/performance`** makes code faster against a measured baseline: one traced slowness fixed and proven, or one metric hillclimbed toward a target.
- **`/benchmark-checklist`** vets a performance measurement before you report or act on it: what limits it, whether the work really ran, errors, repeatability and relevance. Model-invoked: `/performance` calls it.
- **`/eval`** tests how a skill, structure or prompt change affects agent behaviour, with blinded runs on several model families and a blinded judge.
- **`/create-verification-skill`** writes a project-local skill that drives your app the way a user does; **`/maintain-verification-skill`** keeps that skill and its feature map honest as the app changes.
- **`/create-formal-verification-skill`** formally verifies one property of the code where a bug costs most and tests reach least (a model checker, prover or code-level verifier), and leaves a project-local skill that rechecks it; **`/maintain-formal-verification-skill`** brings that verification back in line after code changes that skipped it. Both user-invoked.
- **`/statechart`** checks a TLA+ model of a system that moves between states (a product flow, a protocol, a service) and draws it as a Mermaid statechart, with the shortest path to each state that breaks a rule. User-invoked.

## Pull requests

- **`/pr-walkthrough`** walks you through a PR one decision at a time. It uses **`/show-me`** to explain behavior and **`/folio`** for a separate offline guide per PR when requested. You can draft questions without posting them.
- **`/pr`** drafts bodies, opens and updates PRs, attaches review artifacts and manages GitHub stacks, including conflicts that only appear on GitHub.
- **`/make-pr-easy-to-review`** cleans noisy history, improves the description and adds reviewer guidance without changing behaviour.
- **`/babysit`** drives a GitHub PR or stack to merge-ready: conflicts, then review threads, then CI, with skeptical review-bot triage. It also fixes just the failing CI, or reports what reviewers said. It lands the verified run only when you explicitly ask it to ship.

## Long runs and memory

- **`/autonomous-run`** drives a long task to a checkable exit predicate without stopping: the smallest evidence-backed change per iteration, reverts for what did not help, a checkpoint row each time.
- **`/catch-up`** answers "catch up" or "catch me up" for one current or earlier thread. It checks whether the work still matters and recommends a next step without taking it. Add "since my last message" for a quick recap.
- **`/recall`** rebuilds context across conversations and shared records, for example what you worked on last week. User-invoked.
- **`/pause-resume`** acts on an explicit request to pause or continue work. It saves a `wip:` commit and a resume note, or picks up one prior session from its transcript, branch or note.
- **`/ketchup-video`** shows changes since your last message in a short subtitled video and lists pending decisions below it. User-invoked.
- **`/swarm`** fans a task out to N parallel workers in the background (slices, a race on identical briefs, or both), drains them and returns one report. User-invoked.
- **`/software-factory`** (beta, Matt Pocock's skill) gives shared language for designing a software factory: the tasks it runs and the services it plugs into. User-invoked.
- **`/show-me-your-work`** keeps a decision log for long or unattended runs, so a reviewer can trust the result.
- **`/transcripts`** knows where each harness stores session transcripts. Model-invoked: `/catch-up`, `/recall`, `/show-me-your-work` and `/automate-me` use it.
- **`/automate-me`** turns your working conventions, mined from past chats, into a personal `-mode` skill.
- **`/afk`** (Jakub Krehel's skill) spends the hours you are away improving one project: it gathers evidence, lists at least fifteen ideas, builds the strongest few as single commits on a local `afk/<date>` branch, tries to reject each one, and leaves a report. It pushes nothing unless you asked. User-invoked: run it yourself.
- **`/upskill`** (Jakub Krehel's skill) reads every prompt you typed to coding agents on one project, plus its commits, pull requests and CI runs, counts where your time went, and proposes the checks, hooks, scripts and skills that would have saved the most. It builds the ones you pick. User-invoked: run it yourself.

## Writing

- **`/show-me`** picks the smallest visual that answers the question. It can show a tree, pseudocode, Mermaid or a diff inline. For an interactive explanation or layout, it uses `/folio` for design guidance and renders HTML in the reply where supported. `/to-plan`, `/technical-pdf` and `/improve-codebase-architecture` use it to choose visuals.
- **`/technical-writing`** is the layered standard for docs, RFCs, READMEs, PR descriptions and commit messages. Model-invoked: `/folio` loads it optionally for formal docs and runbooks.
- **`/simplified-technical-english`** writes procedures, instructions and warnings in ASD-STE100 controlled English, with an approved word list and a check script (0xpili's skill). Model-invoked: `/technical-writing` and `/technical-pdf` use it for steps and warnings.
- **`/humanizer`** rewrites text a person will read so it sounds like the writer, ranking 26 AI patterns by strength; the writing skills run it as their final pass. **`/unslop`** is the lighter pass for text an agent reads (skills, plans, logs).
- **`/writing-fragments`**, then **`/writing-shape`** or **`/writing-beats`** (beta): mine raw fragments with no structure, then shape them into an article paragraph by paragraph, or into a journey of beats.

## More from Matt (beta and rarely used)

- **`/loop-me`** grills you into implementable workflow specs over several sessions, using the current folder as a stateful workspace (beta).
- **`/setup-ts-deep-modules`** wires dependency-cruiser into a TypeScript repo so each package is a deep module, reachable only through its entry files (beta).
- **`/git-guardrails-claude-code`** sets up Claude Code hooks that block dangerous git commands (push, `reset --hard`, `clean`, `branch -D`) before they run.
- **`/setup-pre-commit`** adds Husky pre-commit hooks with lint-staged, type checking and tests.
- **`/migrate-to-shoehorn`** moves test files from `as` assertions to `@total-typescript/shoehorn` for partial test data.
- **`/scaffold-exercises`** creates course exercise folders (sections, problems, solutions, explainers) that pass linting.

## Marketing (Corey Haines' skills)

Start with **`/product-marketing`**: it writes the product marketing context file (`.agents/product-marketing.md`) that every other marketing skill reads first. Not sure where to start? **`/marketing-ideas`** lists strategies, **`/marketing-plan`** builds a full plan, and **`/marketing-council`** puts a question to a panel of famous marketers.

- **Strategy and positioning:** **`/marketing-psychology`**, **`/customer-research`**, **`/competitor-profiling`**, **`/offers`**, **`/pricing`**, **`/launch`**, **`/marketing-loops`** (recurring workflows an agent runs on a schedule).
- **Copy and content:** **`/copywriting`**, **`/copy-editing`**, **`/content-strategy`**, **`/lead-magnets`**, **`/free-tools`**, **`/image`**, **`/video`**, **`/social`**.
- **Conversion:** **`/cro`** for pages and forms, **`/signup`**, **`/onboarding`**, **`/popups`**, **`/paywalls`**, **`/ab-testing`**, **`/churn-prevention`**.
- **Search:** **`/seo-audit`**, **`/ai-seo`** for AI search engines, **`/programmatic-seo`**, **`/site-architecture`**, **`/schema`** markup, **`/competitors`** comparison pages, **`/directory-submissions`**, **`/aso`** for app stores.
- **Growth teardown:** **`/reverse-engineer-marketing`** reverse engineers how another company grew: a dated log of its moves against its traffic curve, compared with your own data.
- **Paid and measurement:** **`/ads`**, **`/ad-creative`**, **`/analytics`**, **`/attribution`**.
- **Email and messaging:** **`/emails`** for sequences, **`/cold-email`**, **`/sms`**.
- **Sales and partnerships:** **`/prospecting`**, **`/sales-enablement`**, **`/revops`**, **`/referrals`**, **`/co-marketing`**, **`/influencer-marketing`**, **`/community-marketing`**, **`/public-relations`**, **`/events`**.

## Our skills

Skills distilled from our own work. Most are model-invoked: the agent reaches for them when the situation matches, and you can name them directly.

### Effect and TypeScript

- **`/effect-ts`** reads the installed Effect package's `AGENTS.md` and source, so its guidance always matches the installed version. **`/effect-v3-to-v4`** (user-invoked only) is a manual v3-to-v4 migration driven by Effect's generated migration reference.
- **`/setup-effect-toolchain`** sets up an Effect v4 repo's toolchain (TypeScript 7 with `@effect/tsgo`, Oxlint with the Effect, code-shape and anti-slop plugins, oxfmt) and proves every layer runs.
- **`/pragmatic-effect`** keeps Effect code pragmatic: Effect where it buys typed effects, lifecycle or dependency boundaries, plain helpers everywhere else. Its advanced patterns cover service factories, layers as plugins, carried context, self-rendering errors, atomic writes and variant schemas.
- **`/effect-ai`** writes AI features with Effect AI: one effect run against several models, decision models for routing, rating and judging, branched chats, schemas generated by the model, and typed RPC across an iframe or worker. It sends provider choice to TypeSafe's `typesafe-ai` skill (`npx skills add typesafe-ai/skills --skill typesafe-ai`) and agent traits to `/setup-traits`.
- **`/setup-traits`** (user-invoked only) installs Traits in an Effect project, so each correction you give the agent becomes a trait that later edits are checked against.
- **`/anti-slop-migration`** takes an existing TypeScript codebase to zero anti-slop findings without laundering types.
- **`/typescript-library`** designs a library or SDK's public TypeScript surface so types infer end to end and misuse fails to compile, distilled from TanStack Router and Query: call sites first, type tests, packed-output checks with `attw`, type-cost measurement and semver for types. `/typescript-best-practices` stays the rule set for code inside the implementation.
- **`/tanstack-start-middleware`** registers server-only middleware in TanStack Start without dynamic imports or client import-protection failures.
- **`/agent-sources`** reads a dependency's upstream source at the installed version when types and docs leave a question open.

### Web platform (Google Chrome's skill)

- **`/modern-web-guidance`** searches Chrome's guides for current HTML, CSS and client-side JavaScript practice (dialogs, popovers, anchor positioning, container queries, view transitions, forms and autofill, Core Web Vitals) and returns the matching guide. Model-invoked: it runs before any HTML, CSS or client-side work.

### React and Vercel (Vercel's skills)

- **`/vercel-react-best-practices`** is Vercel's React and Next.js performance guide; **`/vercel-composition-patterns`** covers React composition that scales (compound components, no boolean-prop sprawl); **`/vercel-react-view-transitions`** covers animations with React's View Transition API.
- **`/vercel-react-native-skills`** is the React Native and Expo guide.
- **`/deploy-to-vercel`** deploys an app and returns the link; **`/vercel-cli-with-tokens`** does it with an access token instead of a login; **`/vercel-optimize`** cuts cost and speeds up a deployed project from its metrics.
- **`/web-design-guidelines`** reviews UI code against Vercel's Web Interface Guidelines (accessibility, UX, performance).
- **`/writing-guidelines`** reviews docs and prose against Vercel's writing guidelines.

### Data and infrastructure

- **`/drizzle-postgres`** handles Drizzle on PostgreSQL: bulk updates as one `jsonb` parameter, re-sequencing a diverged branch's migrations, and repairing a stale snapshot so `generate` stops proposing unrelated DDL.
- **`/rds-snapshot-dump`** turns an RDS Postgres snapshot into a portable `pg_dump`.
- **`/query-timeout-diagnosis`** finds the client-side cause of query timeouts while the database is healthy.
- **`/likec4-postcss-isolation`** fixes `likec4 serve` failing on a monorepo's root PostCSS config.
- **`/logging-best-practices`** designs application logging as wide events: one structured, high-cardinality record per request with business and environment context, emitted from middleware through a single logger (Boris Tane's skill).

### Packages and releases

- **`/bun-monorepo`** handles a Bun workspace's dependencies and releases: catalogs without publishing literal `catalog:` specifiers, extending an existing patch safely, and tags and GitHub releases from Changesets with a Bun publish script.
- **`/dependabot-backlog`** folds a Dependabot backlog into one verified PR and groups future updates.

### Git, GitHub and parallel work

- **`/git-split-amended-followup`** splits a fix that was amended into a commit back out as its own follow-up commit.
- **`/spec-port-diverged-branch`** ports a commit across diverged branches by treating it as a spec instead of fighting the cherry-pick.
- **`/pr-size-breakdown`** breaks a large PR's line count into generated files, docs, lockfiles, tests and code.
- **`/parallel-branches`** runs parallel subagents in one worktree, each on its own branch, then joins them into one stack.
- **`/orca`** works inside Orca: proves a web UI change in its built-in browser, and hands a ticket to another agent tab in the same worktree.

### Planning and checks

- **`/to-plan`** writes plans another agent can execute: flows, call trees and behaviour assertions instead of pasted code.
- **`/avoid-feature-creep`** keeps scope tight while planning features, MVPs and backlogs.
- **`/estimate`** gives a ranged estimate with its basis for an agent run, a ticket, a feature or a client quote, and keeps a calibration log so the next estimate is checked against measured runs.
- **`/verify-api-shape`** checks a third-party API's live response shape before trusting fixtures or claims about it.
- **`/wayfinder-reversal`** records a decision that reverses a closed wayfinder ticket and gets the map ready for `/to-spec`.

### Productivity

- **`/i-have-adhd`** shapes replies for a reader with ADHD: next actions first, numbered steps, visible progress and fewer tangents. User-invoked: it stays active until "stop adhd mode" or "normal mode" (Ayoub Ghriss' skill).
- **`/be-ambitious`** rewrites a task as a deeper version of itself, not a bigger one: what a top professional would add, the rawest source material, the named methods and tools, and an external check with a pass criterion. It stops at the rewritten prompt (Dan McAteer's skill).
- **`/explain-this`** explains a paper, PDF, article, diff or repo so you understand it, not just skim it: shaped by a learner profile it keeps in `~/.explain-this/`, checked with quizzes, and kept with spaced-repetition review cards (Dan McAteer's skill).
- **`/fable-5-2-prompt-audit`** audits a project's prompts, instruction files, skills, memory notes and harness code for instructions written for earlier Claude models that Anthropic's Fable 5.2 guide says to remove, test or rewrite, with file and line for each. It edits nothing until you approve (Dan McAteer's skill).
- **`/diagram-rules`** is the judgement for any diagram before the tool: draw or use a table, which kind answers the reader's question, what belongs in a node and on an edge, how much fits, and a check before showing it. Model-invoked: `/show-me`, `/technical-pdf` and `/folio` load it first.
- **`/technical-pdf`** writes and visually checks a technical PDF (report, spec, runbook, proposal) in Typst, including client quotes whose prices compute from a day rate.
- **`/folio`** builds Markdown (`.md`) or Markdown + Svelte (`.svx`) into one self-contained HTML page in the house visual style for any format: blog post, article, report, teammate handoff, explainer, runbook or interactive page, with light and dark modes, highlighted code/diffs, file browsers, D2 diagrams, custom SVGs, animations and embedded mini-apps. Choose it over `/technical-pdf` for an HTML document or a nicer view of a Markdown file.
- **`/file-structure`** places, names and tidies files so the tree explains the code: match the siblings, keep related code together, reuse before writing, improve the folders you touch with move-only commits, and propose wider reorganizations. Model-invoked: it runs before creating, moving or naming a file.
- **`/scratchpad`** decides where non-source output goes: durable output in Matt's structure, temporary files you may want to read or edit in the gitignored `.scratchpad/` folder, agent-only plumbing in the OS temp folder.
- **`/checkbox-picker`** builds a local checkbox picker for bulk keep/delete decisions over dozens of items, then carries them out.
- **`/youtube-video-to-skill`** turns a YouTube tutorial into a skill with exact frames matched to each concept (beta).
- **`/trademark-search`** checks a word against trademark registers through TMview.
- **`/macos-uninstall`** removes a macOS app and everything it leaves behind.
- **`/vscode-theme-to-zed`** ports a VS Code, Cursor or Windsurf color theme to Zed.

### Design

- **`/refactoring-ui`** applies the Refactoring UI rules, scales and review checklist when designing or reviewing web UI.
- **`/app-ux`** builds or reviews application screens against click-cost, state and feedback rules, and replaces the tells of generated UI (buried actions, missing states, confirm modals, decorative KPI cards), distilled from Kole Jain's videos.
- **`/design-references`** finds references on Mobbin for the screens, flows or sections you are designing and gives you a catalog to pick from.
- **`/measure-ui`** proves a build matches its design, a layout fix, hover, focus and animation behaviour, or that a migration stayed pixel-identical by measuring in a live browser instead of eyeballing screenshots.
- **`/redesign-inventory`** inventories every control before a redesign so none is silently dropped.
- **`/logo-surface-board`** judges logo candidates on favicon, reversed, app tile and nav surfaces in one HTML board.
- **`/pen-dev`** designs screens in a pen.dev file with the CLI designer, gates each run to the frames you allowed, and migrates or renames the file's design tokens without breaking overrides.
- **`/plotter`** (Pasquale Vitiello's skill) draws, critiques or animates flat blueprint line drawings as editable SVG, each explaining one idea through one construction relationship (alignment, fit, overlap, something missing). Use it for spot illustrations, empty states and explanatory drawings, not for charts or flowcharts.
- **`/svg-animations`** (supermemory's skill) handcrafts SVG icons, illustrations, animated logos, spinners, path drawing, morphing and motion-path animations with SMIL or CSS.
- **`/break-ui`** (Emil Kowalski's skill) feeds a component worst-case data (long names, unbreakable emails, empty and huge lists, non-Latin text, extreme numbers), puts it behind a dev-only "Demo data / Worst case" toggle, and fixes what breaks.
- **`/mobile-native`** (Emil Kowalski's skill) removes the tells that make a web app feel like a website on a phone: sticky hover, tap highlights, the `100vh` bug, inputs that zoom the page, content under the notch, pull-to-refresh hijacking scroll.
- **`/emil-design-eng`** (Emil Kowalski's skill) applies his UI polish rules: component details, easing, hover and press feedback, and the invisible touches that make an interface feel right.
- **`/apple-design`** (Emil Kowalski's skill) applies Apple's interaction principles to gestures, springs, sheets and direct manipulation.
- **`/pick-ui-library`** (Emil Kowalski's skill) picks the right UI library for a task from his curated list. User-invoked: run it yourself.
- **`/learn-taste`** (Emil Kowalski's skill) turns the design corrections you made in a session into rules with their reasons, written to `DESIGN.md`, a project skill or a lint check. User-invoked: run it yourself.
- **`/ask-sonner`** (Emil Kowalski's skill) sets up, styles and troubleshoots the Sonner toast library.
- **`/ask-emil`** (Emil Kowalski's skill) is his own router over the design and motion skills here: one skill or one short sequence for your situation, and the one to reach for next. User-invoked: run it yourself.
- **`/write-swift`** (Emil Kowalski's skill) writes modern Swift: value types, Swift 6 concurrency and data-race safety, protocols and generics, Swift Testing and macros.

### Motion

- **`/animate`** (Emil Kowalski's skill) builds web animation that passes his craft bar the first time.
- **`/animate-expo`** (Emil Kowalski's skill) builds animation for Expo and React Native that feels right on a real device.
- **`/review-animations`** (Emil Kowalski's skill) reviews animation code against his craft bar. User-invoked: run it yourself.
- **`/improve-animations`** (Emil Kowalski's skill) audits a codebase's animations and writes self-contained fix plans.
- **`/choreograph`** (Emil Kowalski's skill) coordinates several elements that animate together (staggers, sequencing, overlap, crossfades, multi-step flows) so the group reads as one motion.
- **`/gestures`** (Emil Kowalski's skill) builds drag, swipe and sheet interactions that track the finger 1:1, carry velocity on release and stay interruptible.
- **`/remove-animations`** (Emil Kowalski's skill) finds the animations an interface does not need (keyboard actions, high-frequency surfaces, functional data, decoration) and removes them, never adding or retuning motion.
- **`/find-animation-opportunities`** (Emil Kowalski's skill) finds where an interface should animate and where it should not.
- **`/animation-performance`** (Emil Kowalski's skill) finds why an animation drops frames and makes it smooth.
- **`/animation-vocabulary`** (Emil Kowalski's skill) names a motion effect you describe so you can ask for it precisely.

### Interfaces (Jakub Krehel's skills)

One collection that names its own owners: each `better-*` skill holds the rules for one domain, and the others call on them by name.

- **`/better-interface`** reviews a screen, flow or whole interface across all seven domains below and returns one ranked report with a verdict. For a branch, pull request or uncommitted change, run `/interface-review` instead.
- **`/better-accessibility`** reviews and fixes keyboard and focus behaviour, ARIA, accessible names, forms, screen-reader announcements, motion and zoom against WCAG 2.2.
- **`/better-layout`** sets grouping, alignment, reading order and responsive structure, so a layout holds up when it is resized, translated or mirrored.
- **`/better-writing`** writes and reviews interface copy (labels, errors, empty states, confirmations) in the product's own voice.
- **`/better-typography`** sets and reviews how text renders: type scale, spacing, font features, wrapping, truncation and punctuation.
- **`/better-colors`** builds and checks color systems: palette generation, semantic token names, format conversion and measured contrast.
- **`/better-ui`** polishes surfaces and icons with exact values for border radius, optical alignment, shadows and icon states.
- **`/better-motion`** decides what should animate and builds it, with exact values for duration, easing, scale and distance, and recipes for enters, exits, icon swaps, shared layout animation and drag.
- **`/build-design`** builds UI from a Figma file or a design image with the project's existing tokens and components, then compares the result against the design.
- **`/interface-review`** reviews a branch, pull request or uncommitted change for the interface problems it introduced or regressed, and hands the verdict to `/better-interface`. User-invoked: run it yourself.
- **`/explain-interface`** explains how a website, a visual effect or an animation was built, from a live URL or a screenshot. User-invoked: run it yourself.
- **`/break`** renders one component on a temporary page under every scenario that can reach it and marks what breaks. It only observes; `/break-ui` covers the same ground with a worst-case data toggle and fixes. User-invoked: run it yourself.
- **`/state-machine`** renders every state of one component on a throwaway page, with mock data and a switcher, so you can work on each state. User-invoked: run it yourself.
- **`/variant`** builds three versions of one piece of UI that differ on one axis, behind a picker in the real page, and never ranks them. User-invoked: run it yourself.

## Standalone

Off the main flow entirely.

- **`/grill-me`**: the same relentless interview as `/grill-with-docs`, but **stateless**: it saves nothing locally and builds no `GLOSSARY.md`. Reach for it when you are **not working in a working directory** (sharpening a plan, a design, a piece of writing, anything with no repo under it). If you are in a working directory, use `/grill-with-docs` instead: it runs the same interview and leaves a paper trail, so it is strictly the better one.
- **`/grilling`** is the interview primitive itself: rounds, the frontier, facts are the agent's job and decisions are yours. `/grill-me` and `/grill-with-docs` are the two named ways in, and `/triage`, `/wayfinder` and `/improve-codebase-architecture` all run it internally. Reach for it directly only when you want the interview with no wrapper around it.
- **`/prototype`** is a small, throwaway program that answers one design question: does this state model feel right, or what should this UI look like. The answer folds into the real code, the verdict and the question it answered go in the implementation issue or PR, and the prototype (its `.scratchpad/<task>/` folder, variant switch and losing variants) is deleted once the chosen change is merged. It's the detour in step 2 of the main flow, but reach for it any time a design question is hard to settle on paper.
- **`/research`**: delegate reading legwork to a **background agent**: it investigates a question against **primary sources**, then leaves a cited Markdown file in the repo. Keep working while it reads. The file it produces is something to take *into* the main flow at `/grill-with-docs`, since research feeds the thinking rather than replacing it.
- **`/to-questionnaire`** comes in when the thing blocking you isn't in your head or the codebase but in **someone else's**, and it writes them a questionnaire to fill in. It's the inverse of `/grill-me`: instead of interviewing you about the subject, it interviews you about the **send** (who it's going to, what you need back) and aims the questions at the gap. What comes back is material for `/grill-with-docs` or `/to-spec`.
- **`/wizard`** is for the steps only a **human** can take: provisioning infrastructure, setting up credentials or CI secrets, clicking through an unfamiliar third-party dashboard, running a one-off migration or cutover. It generates an interactive bash script that opens each URL, captures each value, and writes it into `.env` and GitHub secrets, so the procedure stops being something you re-explain to an agent every time. Model-invoked, so the agent reaches for it the moment it hits a wall only you can pass. If the agent could just do it itself, it should; this is for where a human is genuinely in the loop.
- **`/wait-what`** is the corrective for a message that didn't land. Use it mid-conversation, inside any other skill, and the agent re-pitches what it just said with the context you were missing, in plain English, using the `GLOSSARY.md` vocabulary. It works after the fact; `/grill-with-docs` is the upfront cure, because a shared language agreed early is what stops the jargon arriving at all.
- **`/sharpen`** makes a task deeper, not bigger: what a top professional would add, the raw material they would start from, their methods and an outside check, then a rewrite of your prompt that asks for exactly that. User-invoked.
- **`/teach`**: learn a concept over multiple sessions, using the current directory as a stateful workspace.
- **`/writing-for-agents`** is the reference for writing documents agents consume: skills, AGENTS.md, pointed-at docs.

## Precondition

**`/setup-matt-pocock-skills`**: run before your first engineering flow to configure the issue tracker, triage labels, and doc layout the other skills assume. Custom issue trackers also work.
