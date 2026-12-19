<script lang="ts">
  import { ArrowUpRight, Check, Copy, MessageSquarePlus, NotebookPen, TextQuote, X } from "@lucide/svelte";
  import { Button, buttonVariants } from "#lib/components/ui/button/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import * as Tooltip from "#lib/components/ui/tooltip/index.js";

  let { subject, thread }: { subject: string; thread?: string } = $props();

  let open = $state(false);
  let target = $state<HTMLElement | null>(null);
  let quote = $state("");
  let draft = $state("");
  let copyState = $state<"idle" | "copied" | "blocked">("idle");
  let editor = $state<HTMLTextAreaElement | null>(null);

  const destination = $derived(thread?.match(/^t3-thread:\/\/v2\/([\w-]+)\/([\w-]+)$/));
  const action = $derived(quote ? "Quote selection" : target ? "Add note" : draft.trim() ? "Edit draft" : "Notes");
  const Icon = $derived(quote ? TextQuote : target ? MessageSquarePlus : NotebookPen);
  const copied = $derived(copyState === "copied");
  const CopyIcon = $derived(copied ? Check : Copy);
  const tooLong = $derived(draft.trim().length > 8000);
  const link = $derived(destination && draft.trim() && !tooLong
    ? `t3code://threads/${destination[1]}/${destination[2]}?prompt=${encodeURIComponent(draft.trim().toWellFormed())}`
    : undefined);

  function capture(element: Element, text = "") {
    if (!element.closest("main") || element.closest("[data-notes], dialog")) return;
    target = element.closest<HTMLElement>("[data-review], [data-source]");
    quote = text;
  }

  function selection() {
    if (open) return;
    const range = window.getSelection();
    if (!range?.rangeCount || range.isCollapsed) {
      if (!document.activeElement?.closest("[data-notes]")) quote = "";
      return;
    }
    const node = range.getRangeAt(0).commonAncestorContainer;
    // Folio renders highlighted code and diffs inside shadow roots.
    const root = node.getRootNode();
    const element = root instanceof ShadowRoot ? root.host : node instanceof Element ? node : node.parentElement;
    if (element && !element.closest("input, textarea, [contenteditable]")) capture(element, range.toString().trim());
  }

  function point(event: Event) {
    const element = event.target;
    if (open || !(element instanceof Element)) return;
    // The click at the end of a text drag must not discard the new quote.
    if (event.type === "click" && !window.getSelection()?.isCollapsed) return;
    capture(element);
  }

  function toggle(next: boolean) {
    open = next;
    if (!open) return;
    copyState = "idle";
    const section = target?.closest<HTMLElement>("[data-review]")?.dataset;
    const source = target?.closest<HTMLElement>("[data-source]")?.dataset.source;
    const context = [section?.review, section?.state].filter(Boolean).join(" · ");
    const excerpt = quote && quote.split("\n").map(line => "> " + line).join("\n");
    const addition = [context, source, excerpt].filter(Boolean).join("\n");
    if (addition || !draft.trim()) draft = [draft.trimEnd() || subject, addition].filter(Boolean).join("\n\n") + "\n";
    target = null;
    quote = "";
  }

  async function copy() {
    const text = draft.trim();
    try {
      await navigator.clipboard.writeText(text);
      if (text === draft.trim()) copyState = "copied";
    } catch {
      if (text !== draft.trim()) return;
      editor?.focus();
      editor?.select();
      copyState = "blocked";
    }
  }
</script>

<svelte:document onselectionchange={selection} onclick={point} onfocusin={point} />

<Dialog.Root {open} onOpenChange={toggle}>
  <div data-notes class:invisible={open} class="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 print:hidden">
    <Dialog.Trigger aria-label={action} title={action} class={buttonVariants({ class: "min-h-11 min-w-11 rounded-full px-3 shadow-overlay" })}>
      <Icon class="size-4.5" aria-hidden="true" />
      <span class="max-sm:sr-only">{action}</span>
    </Dialog.Trigger>
  </div>
  <Dialog.Content initialFocus="textarea" showCloseButton={false} class="gap-3 sm:max-w-lg">
    <Dialog.Header>
      <Dialog.Title>Review notes</Dialog.Title>
      <Dialog.Close aria-label="Close" class={buttonVariants({ variant: "ghost", size: "icon", class: "absolute top-1 end-1 size-11" })}>
        <X aria-hidden="true" />
      </Dialog.Close>
      <Dialog.Description>
        Add a question or keep reading. Reloading clears these notes.
      </Dialog.Description>
    </Dialog.Header>
    <Textarea bind:ref={editor} bind:value={draft} aria-label="Editable draft" rows={9}
      oninput={() => copyState = "idle"} class="field-sizing-fixed max-h-[42dvh] resize-y" />
    <div class="flex items-center justify-end gap-2">
      {#if link}
        <Tooltip.Root>
          <Tooltip.Trigger aria-label="Copy draft" onclick={copy}
            class={buttonVariants({ variant: "outline", size: "icon", class: "size-11" })}>
            <CopyIcon class="size-4.5" aria-hidden="true" />
          </Tooltip.Trigger>
          <Tooltip.Content>{copied ? "Copied" : "Copy draft"}</Tooltip.Content>
        </Tooltip.Root>
        <Button href={link} class="min-h-11 px-4 max-sm:grow">
          Open draft in T3 <ArrowUpRight aria-hidden="true" />
        </Button>
      {:else}
        <Button class="min-h-11 px-4 max-sm:grow" disabled={!draft.trim()} onclick={copy}>
          <CopyIcon aria-hidden="true" /> {copied ? "Copied" : "Copy draft"}
        </Button>
      {/if}
    </div>
    <output class="sr-only">{copied ? "Copied" : ""}</output>
    <output class="text-sm text-ink-2 empty:hidden">
      {#if copyState === "blocked"}
        Copy the selected draft manually.
      {:else if destination && tooLong}
        Over 8,000 characters. Copy the draft or shorten it.
      {:else if link}
        Nothing sends automatically. Copy to add to an existing draft.
      {/if}
    </output>
  </Dialog.Content>
</Dialog.Root>
