import { createChange, createReorder, createRovingFocus, definePrimitive, type ReorderDraft } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/svelte/primitive";

type Options = { value: string[]; onValueChange?: (value: string[]) => void };

const list = definePrimitive({
  name: "reorder",
  options: { value: "list", onValueChange: "callback" },
  controlled: ["value"],
  agent: { actions: ["move"] },
  state: ({ value }: Options) => ({
    value, focused: null as string | null, moving: null as ReorderDraft | null,
  }),
  sync: ({ value }) => ({ value }),
  api(context) {
    const change = createChange(context);
    const sort = createReorder(context, {
      slot: "item", key: "value", draft: "moving",
      set: (next, details) => change("value", next, details),
    });
    return {
      sort,
      move(key: string, index: number) {
        const { value } = context.store.get();
        if (!value.includes(key) || !Number.isInteger(index) || index < 0 || index >= value.length) return false;
        return sort.move(key, index);
      },
      focus: createRovingFocus(context, {
        slot: "item", key: "focused", orientation: () => "vertical",
        claims: (state, part) => part.key === state.value[0],
      }),
    };
  },
  slots: slot => ({
    root: slot<object, { order: string[] }>({
      role: "listbox",
      keys: { none: "Each option handles its own keys." },
      state: (state, { api }) => ({ order: api.sort.order(state) }),
    }),
    item: slot<{ value: string }>({
      role: "option", focus: "roving", props: { value: "string" },
      press: { none: "The reorder behavior handles pointer pickup and keyboard activation." },
      attrs: (state, part) => ({
        tabindex: part.api.focus.tabIndex(state, part),
        "aria-selected": String(part.api.sort.moving(state, part.key)),
        "data-dragging": part.api.sort.dragging(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown(event, { api, key, el }) {
          if (!api.sort.keydown(event, key) && el) api.focus.keydown(event, el);
        },
        pointerdown: (event, { api, key }) => api.sort.pointerdown(event, key),
      },
      bind(el, part) {
        const unbind = part.api.focus.bind(el, part);
        const release = part.api.sort.bind(el, part);
        return () => { unbind(); release(); };
      },
    }),
  }),
});

export const { Root, Item } = createParts(list, { root: "div", item: "div" });
