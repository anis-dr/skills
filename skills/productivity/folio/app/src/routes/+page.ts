import { metadata } from "$doc";

export const prerender = true;
// Hydrate only a document with interactive parts (a diff island, a diagram's key or read steps, or a .svx script or component); see plugins/fences.ts.
export const csr = import.meta.env.FOLIO_PROBE || metadata.interactive === true;
