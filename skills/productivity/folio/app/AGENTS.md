# Folio components

Before using UI SDK, follow the ui-sdk skill if installed. The pinned copy ships at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`. Read `node_modules/@ui-sdk/svelte/docs/llms.txt` and the component pages that apply. For a new component, also search `node_modules/@ui-sdk/svelte/docs/core.md` by heading and read `rendering.md` beside it.

Keep document imports under `$ui/*`. The builder includes the SDK layer for interactive components. Folio supplies the styling for its wrappers. Pages that use the SDK directly without those wrappers get its default theme instead.

Check the offline output with `node app/checks.mjs --rebuild` from the Folio directory. Keep the agent bridge and testing helpers out of the HTML readers receive.
