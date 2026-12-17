<script lang="ts">
  import type { Diagram, Values } from "./index";

  let { diagram, label, active = [], highlight = [], values = {}, selectable = {}, tracing, onselect }: {
    diagram: Diagram;
    label: string;
    active?: readonly string[];
    highlight?: readonly string[];
    values?: Values;
    selectable?: Record<string, string>;
    tracing?: string;
    onselect?: (id: string) => void;
  } = $props();

  // Each copy owns its masks and arrowheads, even when two panels import the same drawing.
  const instance = $props.id();
  const prefix = "folio-" + instance.replace(/[^\w-]/g, "") + "-";
  const svg = $derived(diagram.svg.replace(/( id="|url\(#|(?:xlink:)?href="#)([\w.-]+)/g, "$1" + prefix + "$2")
    .replace('role="img"', 'role="group"'));
  const ids = $derived(new Map(diagram.ids));
  let root: HTMLElement;
  function tokens(id: string) {
    const keys = ids.get(id);
    if (!keys) throw new Error(label + ' has no D2 target "' + id + '"');
    return keys;
  }

  // Fail the initial build on a misspelled reference. Later interactions use the same lookup.
  function validateTargets() {
    for (const id of [...active, ...highlight, ...Object.keys(values), ...Object.keys(selectable)]) tokens(id);
    if (tracing) tokens(tracing);
  }
  if (import.meta.env.SSR) validateTargets();

  // Index only the groups in this drawing. Keep the SVG geometry intact for every update.
  let groups = $state.raw(new Map<string, SVGGElement>());
  $effect(() => {
    const table = new Map<string, SVGGElement>();
    const byToken = new Map<string, string>();
    for (const [id, keys] of ids) for (const key of keys) byToken.set(key, id);
    for (const group of root.querySelectorAll<SVGGElement>("g[class]")) {
      const token = group.classList[0];
      const key = byToken.get(token);
      if (!key) continue;
      group.dataset.part = key;
      table.set(token, group);
    }
    groups = table;
  });

  $effect(() => {
    const current = new Set(active.flatMap(tokens));
    const lit = new Set(highlight.flatMap(tokens));
    for (const [token, group] of groups) {
      group.toggleAttribute("data-current", current.has(token));
      group.toggleAttribute("data-lit", lit.has(token));
      group.toggleAttribute("data-muted", !!lit.size && !lit.has(token) && !current.has(token));
    }
  });

  // Follow the compiled path, including its transform and the mask behind its label.
  $effect(() => {
    if (!tracing) return;
    const strokes: SVGPathElement[] = [];
    for (const token of tokens(tracing)) {
      const line = groups.get(token)?.querySelector<SVGPathElement>(":scope > path.connection");
      if (!line) continue;
      const stroke = line.cloneNode() as SVGPathElement;
      for (const attr of ["id", "class", "style", "marker-start", "marker-end"]) stroke.removeAttribute(attr);
      stroke.setAttribute("data-trace", "");
      stroke.setAttribute("aria-hidden", "true");
      stroke.setAttribute("pathLength", "1");
      if (line.hasAttribute("marker-start") && !line.hasAttribute("marker-end")) stroke.style.setProperty("--direction", "-1");
      line.after(stroke);
      strokes.push(stroke);
    }
    return () => strokes.forEach(stroke => stroke.remove());
  });

  $effect(() => {
    const undo: (() => void)[] = [];
    for (const [id, value] of Object.entries(values)) {
      for (const token of tokens(id)) {
        const group = groups.get(token);
        if (!group) continue;
        const line = group.querySelector("text > tspan:last-child");
        if (!line) throw new Error('Reserve a second line in the D2 label for "' + id + '" with \\n');
        const original = line.textContent;
        line.textContent = String(value);
        line.setAttribute("data-value", "");
        undo.push(() => { line.textContent = original; line.removeAttribute("data-value"); });
      }
    }
    return () => undo.forEach(restore => restore());
  });

  $effect(() => {
    const undo: (() => void)[] = [];
    for (const [id, name] of Object.entries(selectable)) {
      for (const token of tokens(id)) {
        const group = groups.get(token);
        if (!group) continue;
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", name);
        group.setAttribute("tabindex", "0");
        // A thin connector gets a transparent hit area. Keep its original label and marker.
        const path = group.querySelector("path.connection");
        const hit = path?.cloneNode() as SVGPathElement | undefined;
        if (hit) {
          for (const key of ["marker-start", "marker-end", "mask", "style", "class"]) hit.removeAttribute(key);
          hit.setAttribute("stroke", "transparent");
          hit.setAttribute("stroke-width", "28");
          group.prepend(hit);
        }
        group.onclick = () => onselect?.(id);
        group.onkeydown = e => {
          if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onselect?.(id);
          }
        };
        undo.push(() => {
          hit?.remove();
          group.onclick = group.onkeydown = null;
          for (const key of ["role", "aria-label", "tabindex"]) group.removeAttribute(key);
        });
      }
    }
    return () => undo.forEach(remove => remove());
  });
</script>

<figure class="diagram" data-slot="d2-diagram" aria-label={label} bind:this={root}>
  {@html svg}
</figure>

<style>
  figure.diagram {
    padding: 0; margin: 0; background: transparent; border: 0; border-radius: 0; min-width: 0;
    scrollbar-width: thin; overscroll-behavior-inline: contain;
  }
  figure.diagram > :global(svg) {
    min-width: calc(var(--w) * .5); max-width: min(var(--w), var(--diagram-width, 100%));
  }
  figure.diagram :global([data-part]) { transition: opacity var(--dur-short) var(--ease-out); }
  figure.diagram :global([data-part][role=button]) { cursor: pointer; touch-action: manipulation; }
  figure.diagram :global([data-part][role=button]:focus-visible) { outline: 2px solid var(--blue); outline-offset: 3px; }
  figure.diagram :global([data-muted]) { opacity: .68; }
  figure.diagram :global([data-part] > .connection ~ text) { fill: var(--ink-2); }
  figure.diagram :global([data-value]) { font-family: var(--sans); font-variant-numeric: tabular-nums; font-weight: 450; }
  figure.diagram :global([data-current] > .shape > :is(rect, ellipse, path)) { fill: var(--blue-bg); stroke: var(--blue); }
  figure.diagram :global([data-current] text),
  figure.diagram :global([data-lit] > .connection ~ text) { fill: var(--blue); }
  figure.diagram :global(:is([data-current], [data-lit]) > path.connection) {
    stroke: var(--blue); stroke-width: 3.5 !important;
  }
  figure.diagram :global([data-trace]) {
    stroke: var(--amber); stroke-width: 5; fill: none; pointer-events: none;
    stroke-dasharray: 1 1; stroke-dashoffset: calc(var(--direction, 1) * (1 - var(--travel, 0)));
  }
  @supports (fill: context-stroke) {
    figure.diagram :global(marker .connection[fill="#0d32b2" i]) { fill: context-stroke; }
  }
  @media (hover: hover) {
    figure.diagram :global([data-part][role=button]:hover) { opacity: 1; }
    figure.diagram :global([data-part][role=button]:hover text) { fill: var(--blue); }
  }
</style>
