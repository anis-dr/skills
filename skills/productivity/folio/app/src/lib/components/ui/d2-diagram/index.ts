export { default as D2Diagram } from "./d2-diagram.svelte";

// D2 emits a class token per SVG group. A logical edge may match several groups.
export type Diagram = { svg: string; ids: [string, string[]][] };
export type Values = Record<string, string | number>;
export const edgeId = (from: string, to: string) => from + " -> " + to;
