import type { WithElementRef } from "#lib/utils.js";
import { getContext, setContext, type Snippet } from "svelte";
import type { Attachment } from "svelte/attachments";

// The SDK passes attachments through to the final element, including custom triggers.
export type PartProps<T extends { render?: unknown }> = WithElementRef<T> & { child?: T["render"] };

export function bindRef(set: (element: HTMLElement | null) => void): Attachment<HTMLElement> {
	return (element) => {
		set(element);
		return () => set(null);
	};
}

// Top-layer popups can stay in place. Forward explicit portal targets to the SDK
// so it owns mounting, focus and cleanup in the destination document.
export type PortalOptions = { to?: Element | string; disabled?: boolean };
export type PortalProps = PortalOptions & { children?: Snippet };

const portalKey = Symbol("folio-portal");

export function providePortal(options: () => PortalOptions) {
	setContext(portalKey, options);
}

export function usePortal() {
	const inherited = getContext<(() => PortalOptions) | undefined>(portalKey);
	return (options = inherited?.()) => {
		if (!options || options.disabled) return;
		const { to } = options;
		return typeof to === "string" ? globalThis.document?.querySelector(to) : to;
	};
}
