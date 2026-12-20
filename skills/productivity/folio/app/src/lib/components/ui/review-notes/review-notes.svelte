<script lang="ts">
  import { tick } from "svelte";
  import { Check, MessageSquarePlus, MessagesSquare, TextQuote, Trash2, X } from "@lucide/svelte";
  import { Button, buttonVariants } from "#lib/components/ui/button/index.js";
  import * as Popover from "#lib/components/ui/popover/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import { atPoint, keepPinVisible, pageTarget, pinPositions, selectedPassage, type Anchor, type Comment } from "./anchors";
  import CommentPin from "./comment-pin.svelte";
  import ReviewDraft from "./review-draft.svelte";

  let { subject, thread }: { subject: string; thread?: string } = $props();

  let comments = $state<Comment[]>([]);
  let placing = $state(false);
  let selected = $state.raw<Anchor>();
  let editing = $state<number>();
  let fresh = $state<number>();
  let review = $state(false);
  let layer: HTMLDivElement;
  let positions = $state.raw<{ x: number; y: number }[]>([]);
  let nextId = 1;
  const action = $derived(selected ? "Comment on selection" : "Add comment");
  const AddIcon = $derived(selected ? TextQuote : MessageSquarePlus);
  const count = $derived(comments.length + (comments.length === 1 ? " comment" : " comments"));

  function selection() {
    if (review || editing !== undefined) return;
    const next = selectedPassage();
    if (next || !document.activeElement?.closest("[data-add-comment]")) selected = next;
  }

  async function add(anchor: Anchor) {
    placing = false;
    selected = undefined;
    window.getSelection()?.removeAllRanges();
    const id = nextId++;
    fresh = id;
    comments.push({ id, anchor, text: "" });
    // Mount the trigger first so the popover can place focus in the new editor.
    await tick();
    editing = id;
  }

  async function start(event: MouseEvent) {
    if (selected) return add(selected);
    placing = true;
    if (!event.detail) {
      await tick();
      document.querySelector<HTMLElement>("main :is([data-review], h1, h2, p)[tabindex]")?.focus();
    }
  }

  async function focusLauncher() {
    await tick();
    if (document.activeElement === document.body) {
      document.querySelector<HTMLElement>("[data-add-comment]")?.focus({ preventScroll: true });
    }
  }

  function cancel() {
    placing = false;
    focusLauncher();
  }

  function remove(id: number) {
    comments = comments.filter(comment => comment.id !== id);
    fresh = undefined;
    editing = undefined;
    focusLauncher();
  }

  function close(comment: Comment, keepQuote = false) {
    if (editing !== comment.id) return;
    const hasQuote = comment.anchor.quote && (fresh !== comment.id || keepQuote);
    fresh = undefined;
    if (!comment.text.trim() && !hasQuote) remove(comment.id);
    else editing = undefined;
  }

  function findPin(id: number) {
    return layer.querySelector<HTMLElement>(`[data-pin="${id}"]`);
  }

  async function visit(id: number) {
    review = false;
    await tick();
    findPin(id)?.scrollIntoView({ block: "center" });
    editing = id;
  }

  $effect(() => {
    const anchors = comments.map(comment => comment.anchor);
    if (!anchors.length) return;
    const position = () => { positions = pinPositions(anchors, layer); };
    const observer = new ResizeObserver(position);
    observer.observe(document.querySelector("main")!);
    for (const anchor of anchors) observer.observe(anchor.element);
    position();
    window.addEventListener("resize", position);
    document.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      document.removeEventListener("scroll", position, true);
    };
  });

  $effect(() => {
    if (!placing) return;
    const sections = document.querySelectorAll<HTMLElement>("main :is([data-review], h1, h2, p):not([tabindex])");
    for (const section of sections) section.tabIndex = 0;

    function press(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        cancel();
      }
      const element = pageTarget(event.target);
      if (element && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        add(selectedPassage() ?? atPoint(element));
      }
    }

    function intercept(event: Event) {
      const element = pageTarget(event.target);
      if (!element) return;
      event.stopPropagation();
      if (element.closest("input, select, textarea, summary, [role=slider]")) event.preventDefault();
    }

    function place(event: MouseEvent) {
      const element = pageTarget(event.target);
      if (!element) return;
      event.preventDefault();
      event.stopPropagation();
      add(selectedPassage() ?? atPoint(element, event.detail ? { x: event.clientX, y: event.clientY } : undefined));
    }

    document.addEventListener("keydown", press, true);
    document.addEventListener("pointerdown", intercept, true);
    document.addEventListener("click", place, true);
    return () => {
      for (const section of sections) section.removeAttribute("tabindex");
      document.removeEventListener("keydown", press, true);
      document.removeEventListener("pointerdown", intercept, true);
      document.removeEventListener("click", place, true);
    };
  });
</script>

<svelte:document onselectionchange={selection} />

<div data-notes data-placing={placing || undefined} class="print:hidden">
  <span class="sr-only" role="status">{placing ? "Choose a spot in the guide. Press Enter to place a comment or Escape to cancel." : ""}</span>
  <div bind:this={layer} class="absolute inset-x-0 top-0 z-20">
    {#each comments as comment, index (comment.id)}
      {@const point = positions[index]}
      <Popover.Root presentation="auto" open={editing === comment.id} onOpenChange={open => open ? editing = comment.id : close(comment)}>
        <Popover.Trigger data-pin={comment.id} aria-label={"Edit comment " + (index + 1)}
          class="control-focus absolute flex size-9 -translate-x-1.5 -translate-y-8 cursor-pointer items-center justify-center"
          style={point ? `left: ${point.x}px; top: ${point.y}px` : "visibility: hidden"}>
          <CommentPin number={index + 1} onPage />
        </Popover.Trigger>
        <Popover.Content initialFocus="textarea" collisionPadding={12} sideOffset={10}
          side={point && document.documentElement.clientWidth >= 800 ? "right" : "bottom"}
          class="comment-editor group/editor w-[22rem] gap-0 rounded-2xl p-0 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-full data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)]">
          <div aria-hidden="true" class="mx-auto mt-2 hidden h-1 w-9 shrink-0 rounded-full bg-track group-data-[presentation=sheet]/editor:block"></div>
          <div {@attach node => keepPinVisible(node, findPin(comment.id), comment.anchor)}
            class="flex min-h-12 shrink-0 items-center justify-between gap-2 ps-4 pe-1.5">
            <Popover.Title class="flex min-w-0 items-center gap-2">
              <CommentPin number={index + 1}/>
              {#if comment.anchor.section}<span class="sr-only">Comment {index + 1} on</span>{/if}
              <span class="truncate" title={comment.anchor.section}>{comment.anchor.section || "Comment"}</span>
            </Popover.Title>
            <Popover.Close aria-label="Close comment" title="Close comment"
              class={buttonVariants({variant:"ghost", size:"icon", class:"size-11 rounded-full text-muted-foreground"})}>
              <X aria-hidden="true" class="size-[18px]"/>
            </Popover.Close>
          </div>
          {#if comment.anchor.quote}
            <div class="mx-4 mb-2 max-h-[min(5rem,14dvh)] shrink-0 overflow-y-auto border-s-2 border-primary/50 ps-2.5 text-sm leading-5 whitespace-pre-wrap text-ink-2 wrap-anywhere" dir="auto">{comment.anchor.quote}</div>
          {/if}
          <Textarea aria-label="Comment text" placeholder="Write a comment…" bind:value={comment.text}
            dir="auto" rows={2} class="min-h-14 max-h-[min(10rem,26dvh)] resize-none rounded-none border-0 bg-transparent px-4 py-1 text-[16px] leading-6 caret-primary shadow-none focus-visible:shadow-[inset_3px_0_0_var(--blue)] focus-visible:ring-0 md:text-[15px]"
            onkeydown={event => {
              if (!event.isComposing && event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                close(comment, true);
              }
            }} />
          <div class="flex shrink-0 items-center justify-between gap-2 py-2 ps-1.5 pe-3">
            {#if fresh !== comment.id}
              <Button aria-label="Remove comment" title="Remove comment" variant="ghost" size="icon"
                class="size-11 rounded-full text-muted-foreground hover:bg-danger-bg hover:text-danger"
                onclick={() => remove(comment.id)}><Trash2 aria-hidden="true"/></Button>
            {/if}
            <Button disabled={!comment.text.trim() && !comment.anchor.quote} variant="primary"
              class="ms-auto min-h-11 rounded-full px-4 font-semibold disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
              onclick={() => close(comment, true)}><Check aria-hidden="true"/>{!comment.text.trim() && comment.anchor.quote ? "Keep quote" : "Done"}</Button>
          </div>
        </Popover.Content>
      </Popover.Root>
    {/each}
  </div>

  <div class:invisible={editing !== undefined || review}
    class="fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex items-center rounded-full bg-foreground text-background shadow-overlay">
    {#if placing}
      <span class="ps-4 text-sm font-medium">Choose a spot</span>
      <Button aria-label="Cancel placement" title="Cancel placement" size="icon" class="size-11 rounded-full shadow-none" onclick={cancel}>
        <X aria-hidden="true"/>
      </Button>
    {:else}
      <Button data-add-comment aria-label={action} title={action} onclick={start} class="min-h-11 min-w-11 rounded-full px-3 shadow-none">
        <AddIcon aria-hidden="true" class="size-5"/>
        {#if !comments.length || selected}<span class={selected ? "" : "max-[1200px]:sr-only"}>{action}</span>{/if}
      </Button>
      {#if comments.length}
        <span class="h-4 w-px bg-background/35"></span>
        <Button aria-label={"Review " + count} title="Review comments" class="min-h-11 min-w-11 rounded-full px-3 shadow-none" onclick={() => review = true}>
          <MessagesSquare aria-hidden="true"/>{comments.length}
        </Button>
      {/if}
    {/if}
  </div>
  <ReviewDraft bind:open={review} {comments} {count} {subject} {thread} {visit}/>
</div>

<style>
  :global(.page:has([data-notes])) {
    position: relative;
    top: var(--comment-shift, 0px);
  }
  @media (prefers-reduced-motion: no-preference) {
    :global(.page:has([data-notes])) { transition: top var(--dur-medium) ease-in-out; }
  }
  /* Continue the sheet behind the translucent iOS keyboard toolbar. */
  :global(.comment-editor[data-presentation="sheet"]) {
    box-shadow: 0 min(var(--keyboard-inset, 0px), 6rem) 0 var(--paper), var(--shadow-overlay);
  }
  :global(main:has([data-placing]) :not([data-notes], [data-notes] *)) { cursor: crosshair !important; }
</style>
