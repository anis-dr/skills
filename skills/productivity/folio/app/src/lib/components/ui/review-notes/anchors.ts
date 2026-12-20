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

// The SDK locks the page underneath a sheet. Scrolling it during keyboard focus
// makes WebKit pan the visual viewport again, sometimes hiding the sheet itself.
export function keepPinVisible(header: HTMLElement, pin: HTMLElement | null, anchor: Anchor) {
  const sheet = header.closest<HTMLElement>("[data-presentation]");
  const page = pin?.closest<HTMLElement>(".page");
  if (!sheet || !pin || !page) return;
  const viewport = window.visualViewport;
  let previousHeight = viewport?.height ?? window.innerHeight;
  const fit = () => {
    if (sheet.dataset.presentation !== "sheet") return;
    const top = viewport?.offsetTop ?? 0;
    const height = viewport?.height ?? window.innerHeight;
    const bottom = top + height - sheet.offsetHeight;
    // Rapid keyboard resizes can snap an open sheet to its closed position.
    // Only correct the sheet's own scroller when it has disappeared entirely.
    if (height > previousHeight && sheet.hasAttribute("data-open") && sheet.dataset.driver === "scroll-snap") {
      const panel = sheet.getBoundingClientRect();
      if (panel.top >= top + height) {
        sheet.closest<HTMLElement>('[data-slot="popover-viewport"]')?.scrollBy({
          top: panel.bottom - (top + height), behavior: "instant",
        });
      }
    }
    previousHeight = height;
    const rect = pin.getBoundingClientRect();
    const target = anchor.element.getBoundingClientRect();
    const line = parseFloat(getComputedStyle(anchor.element).lineHeight) || 24;
    const selected = anchor.range?.getClientRects()[0];
    const point = target.top + target.height * anchor.offset.y;
    const passage = selected?.bottom ?? Math.min(target.bottom, Math.max(target.top + 2 * line, point + line / 2));
    // Measure from the reading position even during a previous adjustment.
    const current = parseFloat(getComputedStyle(page).top) || 0;
    const min = top + 8 - (rect.top - current);
    const max = bottom - 8 - (Math.max(rect.bottom, passage) - current);
    const shift = Math.max(min, Math.min(0, max));
    page.style.setProperty("--comment-shift", Math.round(shift) + "px");
  };
  let frame = 0;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fit);
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(sheet);
  viewport?.addEventListener("resize", schedule);
  viewport?.addEventListener("scroll", schedule);
  return () => {
    viewport?.removeEventListener("resize", schedule);
    viewport?.removeEventListener("scroll", schedule);
    cancelAnimationFrame(frame);
    observer.disconnect();
    page.style.removeProperty("--comment-shift");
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
