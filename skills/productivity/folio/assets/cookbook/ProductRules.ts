import type { Revision } from "$ui/implementation-walkthrough";

type Cup = { done: boolean };
const isDone = (cup: Cup) => cup.done;

export const revisions: (Revision & { ready: (cups: Cup[]) => boolean })[] = [
  {
    title: "First cup",
    code: "function ready(cups) {\n  return cups.some(isDone);\n}",
    lines: [2],
    ready: cups => cups.some(isDone),
    text: "One finished drink sends the customer to the counter.",
  },
  {
    title: "All cups",
    code: "function ready(cups) {\n  return cups.every(isDone);\n}",
    lines: [2],
    ready: cups => cups.every(isDone),
    text: "Both drinks have to be ready. An empty ticket still slips through.",
  },
  {
    title: "Guard",
    code: "function ready(cups) {\n  if (!cups.length) return false;\n  return cups.every(isDone);\n}",
    lines: [2],
    ready: cups => cups.length > 0 && cups.every(isDone),
    text: "The first line keeps empty tickets off the board. The second checks each drink.",
  },
];

export const tickets = [
  { expected: false, label: "Empty", cups: [] },
  { expected: false, label: "One of two", cups: [{ done: true }, { done: false }] },
  { expected: true, label: "Both", cups: [{ done: true }, { done: true }] },
];
