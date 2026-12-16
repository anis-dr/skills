// Compiled into a temporary verification page only. No model, network or browser extension is involved.
import { createAgent } from "@ui-sdk/svelte/agent";
import { checkPattern, settle, type Pattern } from "@ui-sdk/core/testing";

const agent = createAgent();
const patterns: Record<string, Pattern> = {
  checkbox: "checkbox", switch: "switch", slider: "slider", accordion: "accordion",
  tabs: "tabs", "radio-group": "radio-group", "segmented-control": "radio-group",
  toolbar: "toolbar", tree: "tree", "combobox-input": "combobox",
};

Object.assign(window, {
  __folioProbe: {
    snapshot: () => agent.snapshot(),
    async act(ref: string, action: string, args: unknown[]) {
      const result = await agent.act({ steps: [{ ref, action, args }] });
      if (!result.ok) throw new Error(JSON.stringify(result.error));
      await settle();
    },
    async check() {
      let count = 0;
      await settle();
      for (const [slot, pattern] of Object.entries(patterns)) {
        for (const el of document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)) {
          if (!el.checkVisibility({ visibilityProperty: true }) || el.closest("[inert], [hidden], [data-disabled]")) continue;
          // A toolbar owns the tab stop and moves focus without changing the selected radio.
          if (pattern === "radio-group" && el.closest('[role="toolbar"]')) continue;
          await checkPattern(el, pattern);
          count++;
        }
      }
      return count;
    },
  },
});
