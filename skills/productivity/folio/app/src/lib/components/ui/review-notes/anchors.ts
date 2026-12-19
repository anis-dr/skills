type Position = { x: number; y: number };

export type Anchor = {
  element: Element;
  fallback: Element;
  offset: Position;
  range?: Range;
  section: string;
  source: string;
  state: string;
  quote: string;
  label: string;
};

export type Comment = { id: number; anchor: Anchor; text: string };

const compact = (text: string | null | undefined) => text?.trim().replace(/\s+/g, " ") ?? "";

function capture(element: Element, x: number, y: number, range?: Range, quote = ""): Anchor {
  const section = element.closest<HTMLElement>("[data-review]");
  const bounds = element.getBoundingClientRect();
  const label = element.closest("[aria-label], figcaption, p, li, th, td, button, h1, h2, h3, a, code");
  const detail = compact(label?.getAttribute("aria-label") ?? label?.textContent);
  return {
    element,
    fallback: section ?? element.closest("main")!,
    offset: { x: (x - bounds.left) / (bounds.width || 1), y: (y - bounds.top) / (bounds.height || 1) },
    range,
    section: section?.dataset.review ?? "",
    source: element.closest<HTMLElement>("[data-source]")?.dataset.source ?? "",
    state: section?.dataset.state ?? "",
    quote,
    label: quote ? "" : detail.length > 150 ? detail.slice(0, 149) + "…" : detail,
  };
}

export function pageTarget(node: EventTarget | null) {
  return node instanceof Element && node.closest("main") &&
    !node.closest("[data-notes], dialog, [popover]") ? node : null;
}

export function atPoint(element: Element, point?: Position) {
  const bounds = element.getBoundingClientRect();
  return capture(element, point?.x ?? bounds.left + bounds.width / 2, point?.y ?? bounds.top + bounds.height / 2);
}

export function selectedPassage(): Anchor | undefined {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const quote = selection.toString().trim();
  if (!quote) return;
  const range = selection.getRangeAt(0).cloneRange();
  const node = range.commonAncestorContainer;
  // Highlighted code and diffs live inside Folio's open shadow roots.
  const root = node.getRootNode();
  const element = pageTarget(root instanceof ShadowRoot ? root.host : node instanceof Element ? node : node.parentElement);
  if (!element || element.closest("input, textarea, [contenteditable]")) return;
  const rect = range.getClientRects()[0];
  if (rect) return capture(element, rect.right, rect.top, range, quote);
}

export function pinPositions(anchors: Anchor[], layer: HTMLElement): Position[] {
  const origin = layer.getBoundingClientRect();
  const placed: Position[] = [];
  for (const anchor of anchors) {
    const { element, fallback, offset, range } = anchor;
    const visible = element.getClientRects().length > 0;
    const bounds = (visible ? element : fallback).getBoundingClientRect();
    const selected = range?.getClientRects()[0];
    const left = selected?.right ?? (bounds.left + bounds.width * offset.x);
    // Keep prose readable and controls clickable. Free-form diagrams retain the
    // exact point, while a text marker sits just above the passage.
    const block = visible && element.closest("button, input, select, textarea, summary, [role=button], [role=radio], [role=slider], p, h1, h2, h3, figcaption, a");
    const top = block ? block.getBoundingClientRect().top - 5 : selected?.top ?? (bounds.top + bounds.height * offset.y);
    const x = Math.max(8, Math.min(left, document.documentElement.clientWidth - 32)) - origin.left;
    const y = Math.max(32, top - origin.top);
    let spot = { x, y };
    const jump = left > document.documentElement.clientWidth / 2 ? -38 : 38;
    while (placed.some(pin => Math.abs(pin.x - spot.x) < 36 && Math.abs(pin.y - spot.y) < 36)) {
      spot.x += jump;
      if (spot.x + origin.left < 8 || spot.x + origin.left > document.documentElement.clientWidth - 32) {
        spot = { x, y: spot.y + 38 };
      }
    }
    placed.push(spot);
  }
  return placed;
}

// A phone keyboard can cover the spot the reader just picked. Leave enough room
// to bring even the last line of the document above the sheet.
export function keepPinVisible(header: HTMLElement, pin: HTMLElement | null) {
  const sheet = header.closest<HTMLElement>("[data-presentation]");
  const notes = pin?.closest<HTMLElement>("[data-notes]");
  if (!sheet || !pin || !notes) return;
  const viewport = window.visualViewport;
  const fit = () => {
    if (sheet.dataset.presentation !== "sheet") return;
    const top = viewport?.offsetTop ?? 0;
    const height = (viewport?.height ?? window.innerHeight) - sheet.offsetHeight;
    const rect = pin.getBoundingClientRect();
    if (height < rect.height || (rect.top >= top + 8 && rect.bottom + 52 <= top + height)) return;
    const delta = rect.bottom - (top + Math.max(rect.height + 8, height * 0.4));
    const missing = window.scrollY + delta + window.innerHeight - document.documentElement.scrollHeight;
    if (missing > 0) notes.style.paddingBottom = Math.ceil(notes.offsetHeight + missing) + "px";
    window.scrollBy({ top: delta, behavior: "instant" });
  };
  const observer = new ResizeObserver(fit);
  observer.observe(sheet);
  viewport?.addEventListener("resize", fit);
  return () => {
    viewport?.removeEventListener("resize", fit);
    observer.disconnect();
    notes.style.removeProperty("padding-bottom");
  };
}

function context(anchor: Anchor) {
  const { section, state, source, label, quote } = anchor;
  const excerpt = quote || label;
  return [
    [section, state].filter(Boolean).join(" · "),
    source,
    excerpt && excerpt.split("\n").map(line => "> " + line).join("\n"),
  ].filter(Boolean).join("\n");
}

export function draftText(subject: string, comments: Comment[]) {
  const notes = comments.map(({ text, anchor }, index) => {
    const body = [context(anchor), text.trim()].filter(Boolean).join("\n");
    return `${index + 1}. ${body}`;
  });
  return [subject, ...notes].join("\n\n").trim();
}
