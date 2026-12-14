import { assign, createMachine, initialTransition, transition, type MachineConfig } from "xstate";

export type Context = Record<string, number | string | boolean>;
export type State = {
  id: string;
  label: string;
  detail?: string;
  diagramId?: string;
  type?: "parallel" | "final";
  initial?: string;
  states?: readonly State[];
  done?: string;
};
export type Edge = {
  from: string;
  event: string;
  to: string;
  guard?: (context: Readonly<Context>) => boolean;
  blocked?: string;
  update?: (context: Readonly<Context>) => Context;
};
export type Scenario = { label: string; events: readonly string[] };
export type View = { active: string[]; context: Context; event?: string };

type Event = { type: string };
type Config = NonNullable<MachineConfig<Context, Event>["states"]>[string];

export function compile(states: readonly State[], edges: readonly Edge[], initial: string, context: Context = {}) {
  const nodes = new Map<string, State>();
  const paths = new Map<string, string>();
  function index(list: readonly State[], prefix = "") {
    for (const node of list) {
      if (!node.id || nodes.has(node.id) || /[.#]/.test(node.id)) throw Error("Invalid or duplicate state ID: " + node.id);
      nodes.set(node.id, node);
      const path = prefix + node.id;
      paths.set(node.id, path);
      if (node.states) index(node.states, path + ".");
    }
  }
  index(states);
  if (!states.some(s => s.id === initial)) throw Error("Unknown initial state: " + initial);
  for (const node of nodes.values()) {
    if (node.done && !nodes.has(node.done)) throw Error("Unknown completion target: " + node.done);
    if (node.states && node.type !== "parallel" && !node.states.some(s => s.id === node.initial)) {
      throw Error("Expected an initial child in " + node.id);
    }
  }
  const outgoing = new Map<string, Edge[]>();
  for (const edge of edges) {
    if (!nodes.has(edge.from) || !nodes.has(edge.to)) throw Error("Unknown endpoint for " + edge.event);
    if (nodes.get(edge.from)?.type === "final") throw Error("Final state has an outgoing event: " + edge.from);
    const list = outgoing.get(edge.from) ?? [];
    // XState takes the first passing guard. An unconditional choice must come last.
    if (!edge.event || list.some(e => e.event === edge.event && (!e.guard || e.to === edge.to))) {
      throw Error("Ambiguous transition for " + edge.event + " in " + edge.from);
    }
    list.push(edge);
    outgoing.set(edge.from, list);
  }

  function configure(node: State): Config {
    const on: NonNullable<Config["on"]> = {};
    const choices = outgoing.get(node.id) ?? [];
    for (const event of new Set(choices.map(edge => edge.event))) {
      on[event] = choices.filter(edge => edge.event === event).map(({ to, guard, update }) => ({
        target: "#" + to,
        guard: guard ? ({ context }) => guard(context) : undefined,
        actions: update ? assign(({ context }) => update(context)) : undefined,
      }));
    }
    return {
      id: node.id, on, type: node.type, initial: node.initial,
      states: node.states && Object.fromEntries(node.states.map(s => [s.id, configure(s)])),
      onDone: node.done ? "#" + node.done : undefined,
    };
  }

  const machine = createMachine({
    types: {} as { context: Context; events: Event },
    context, initial, states: Object.fromEntries(states.map(s => [s.id, configure(s)])),
  });
  const [start] = initialTransition(machine);
  type Snapshot = typeof start;
  const active = (state: Snapshot, id: string) => state.matches(paths.get(id)!);
  const leaves = [...nodes.values()].filter(n => !n.states?.length);
  const describe = (state: Snapshot) => leaves.filter(n => active(state, n.id));
  const enabled = (state: Snapshot, edge: Edge) =>
    active(state, edge.from) && machine.getTransitionData(state, { type: edge.event })
      .some(t => t.source.id === edge.from && t.target?.some(node => node.id === edge.to));
  function advance(state: Snapshot, event: string) {
    const valid = edges.filter(e => e.event === event && enabled(state, e));
    if (!valid.length) return;
    const [next] = transition(machine, state, { type: event });
    return { snapshot: next, event, edges: valid };
  }
  return { machine, start, active, describe, enabled, advance, nodes, outgoing };
}

export type Model = ReturnType<typeof compile>;
export type Snapshot = Model["start"];
