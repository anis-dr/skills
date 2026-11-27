---
name: setup-traits
description: "Set up Traits (crosshatch/traits) in an Effect project: the MCP server that saves your coding corrections as traits and checks every later edit against them."
disable-model-invocation: true
---

# Setup Traits

[Traits](https://traits.sh) turns a correction you give the agent into a trait: a Markdown file in `.agents/traits/<name>.md` with `name`, `subject`, `requirement`, optional `applicability`, `purpose` and optional context. An MCP server exposes two tools. `derive_trait` proposes a trait and saves it after the user approves it. `check_traits` uses a decision model to check files against the saved traits. The package ships its own `traits` skill, which describes the workflow.

Upstream owns the setup steps. Follow [SETUP.md](https://github.com/crosshatch/traits/blob/main/SETUP.md) from the project's Git checkout, and add the checks below.

## Before installing

1. Confirm that the project uses Effect. Traits loads `traits.ts`, a config file that exports Effect layers, so a project without Effect needs `effect` and `@effect/platform-node` added, and the user must approve that first.
2. Read the peer requirements of the current `traits` package (`npm view traits peerDependencies`). Compare them with the installed `effect` version. If the project is below the peer range, stop and ask: an Effect upgrade is its own task, and SETUP.md forbids silent upgrades.
3. Ask the user which providers and models to use. Offer OpenRouter as the default (one key, `OPENROUTER_API_KEY`, covers both the decision model and the language model). Decision models come from `https://openrouter.ai/api/v1/models?output_modalities=decisions`. The language model must support structured output, with `strictJsonSchema: true`.

## Credentials

- Never ask for an API key in chat. Before writing `.env`, check that Git ignores it, and tell the user which variable to set. If the user wants help putting the key in place, call the Skill tool with "wizard".
- Add `traits.sqlite` and `traits.sqlite-*` to `.agents/traits/.gitignore`, keeping any entries already there. The trait Markdown files stay committed.

## Skill and MCP server

- Install the package's own `traits` skill for the agent running the setup. Use the package manager's linked skills when it supports them, otherwise the skills CLI pointed at the installed package. The CLI copies a snapshot, so tell the user to run it again after each Traits upgrade.
- Merge the Traits MCP server into the agent's existing MCP config, keeping the other servers. The working directory is the checkout root.

## Done when

- The MCP server starts and exposes `derive_trait` and `check_traits`.
- The agent finds the `traits` skill.
- Any step blocked on a credential or a reconnect is reported as blocked, not as passed.

Do not create a trait to test the setup.
