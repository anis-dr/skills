<script lang="ts">
  import { ArrowUpRight, Check, ChevronDown, Copy, Pencil, TextSelect, X } from "@lucide/svelte";
  import { tick } from "svelte";
  import { Button, buttonVariants } from "#lib/components/ui/button/index.js";
  import * as Dialog from "#lib/components/ui/dialog/index.js";
  import { Textarea } from "#lib/components/ui/textarea/index.js";
  import * as Tooltip from "#lib/components/ui/tooltip/index.js";
  import CommentPin from "./comment-pin.svelte";
  import { draftText, type Comment } from "./anchors";

  let { open = $bindable(), comments, count, subject, thread, visit }: {
    open: boolean;
    comments: Comment[];
    count: string;
    subject: string;
    thread?: string;
    visit: (id: number) => void;
  } = $props();

  let copied = $state(false);
  let manual = $state(false);
  let fallback = $state<HTMLTextAreaElement | null>(null);
  // T3's iOS file preview opens external web links. iPadOS can report a desktop Mac user agent.
  const isIOS = typeof window !== "undefined" && (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
  const promptBase = isIOS ? "https://app.t3.codes" : "t3code://threads";
  const text = $derived(draftText(subject, comments));
  const destination = $derived(thread?.match(/^t3-thread:\/\/v2\/([\w-]+)\/([\w-]+)$/));
  const link = $derived(destination && text.length <= 8000
    ? `${promptBase}/${destination[1]}/${destination[2]}?prompt=${encodeURIComponent(text.toWellFormed())}`
    : undefined);

  $effect(() => {
    if (!open) {
      manual = false;
      copied = false;
    }
  });

  function selectDraft() {
    fallback?.focus();
    fallback?.select();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      manual = true;
      await tick();
      selectDraft();
    }
  }
</script>

<Dialog.Root bind:open presentation="auto">
  <Dialog.Content initialFocus="content" showCloseButton={false}
    class="group/review flex flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[27rem] data-[presentation=sheet]:max-w-full data-[presentation=sheet]:translate-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[env(safe-area-inset-bottom)]">
    <div aria-hidden="true" class="mx-auto mt-2 hidden h-1 w-9 shrink-0 rounded-full bg-track group-data-[presentation=sheet]/review:block"></div>
    <div class="flex shrink-0 items-start justify-between gap-2 py-4 ps-5 pe-2">
      <Dialog.Header class="gap-0.5 pe-0">
        <Dialog.Title class="text-lg">{count}</Dialog.Title>
        <Dialog.Description class="text-[length:var(--text-label)] leading-5">Reloading clears your comments.</Dialog.Description>
      </Dialog.Header>
      <Dialog.Close aria-label="Close comments" class={buttonVariants({ variant: "ghost", size: "icon", class: "-mt-1 size-11 rounded-full text-muted-foreground" })}>
        <X aria-hidden="true" class="size-[18px]" />
      </Dialog.Close>
    </div>
    <div class="min-h-0 max-h-[52dvh] divide-y divide-line overflow-y-auto overscroll-contain border-y border-line px-5">
      {#each comments as comment, index (comment.id)}
        {@const { section, state, source, label, quote } = comment.anchor}
        {@const excerpt = label || (comment.text.trim() && quote)}
        <div class="relative py-2">
          <div class="flex w-full items-start gap-3 pt-2 pb-0.5 text-start has-[button:hover]:text-primary">
            <CommentPin number={index + 1} />
            <span dir="auto" class="min-w-0 grow pt-px text-[15px] leading-[1.45] whitespace-pre-wrap wrap-anywhere">{comment.text.trim() || comment.anchor.quote}</span>
            <button type="button" class="control-focus mt-1 shrink-0 cursor-pointer rounded-compact text-muted-foreground after:absolute after:inset-0 hover:text-primary"
              aria-label={"Go to comment "+(index + 1)} onclick={() => visit(comment.id)}>
              <Pencil class="size-4" aria-hidden="true"/>
            </button>
          </div>
          {#if state || source || excerpt}
            <details class="group/detail relative ms-[35px] text-[length:var(--text-label)] text-muted-foreground">
              <summary class="me-11 flex max-w-full cursor-pointer list-none items-center gap-1 pt-1 pb-2 hover:text-foreground">
                <span class="truncate group-open/detail:whitespace-normal group-open/detail:wrap-anywhere">{section || "Context"}</span>
                <ChevronDown class="size-3.5 shrink-0 group-open/detail:rotate-180" aria-hidden="true" />
              </summary>
              <div class="mb-2 space-y-1 rounded-control bg-muted px-3 py-2 leading-5 text-ink-2 wrap-anywhere">
                {#if excerpt}<div dir="auto" class="whitespace-pre-wrap">{excerpt}</div>{/if}
                {#if state}<div>{state}</div>{/if}
                {#if source}<div class="font-mono text-xs leading-5">{source}</div>{/if}
              </div>
            </details>
          {:else if section}
            <div class="ms-[35px] py-1 text-[length:var(--text-label)] text-muted-foreground wrap-anywhere">{section}</div>
          {/if}
        </div>
      {/each}
    </div>
    {#if manual}
      <label class="px-5 pt-3 text-sm">Copy the selected draft manually.
        <Textarea bind:ref={fallback} readonly value={text} class="mt-1 max-h-24 resize-none field-sizing-fixed" rows={3} />
      </label>
    {:else if destination && !link}
      <span class="px-5 pt-3 text-sm text-ink-2">Over 8,000 characters. Copy the draft to keep every comment.</span>
    {/if}
    <div class="flex shrink-0 items-center justify-end gap-2 p-4">
      {#if manual}
        <Button variant={link ? "secondary" : "primary"} aria-label="Select all" class="min-h-11 rounded-full px-4 font-semibold" onclick={selectDraft}>
          <TextSelect aria-hidden="true"/><span class={link ? "max-sm:sr-only" : ""}>Select all</span>
        </Button>
      {:else if link}
        <Tooltip.Root>
          <Tooltip.Trigger aria-label={copied ? "Copied" : "Copy draft"} onclick={copy} class={buttonVariants({ variant: "secondary", size: "icon", class: "size-11 rounded-full sm:w-24" })}>
            {#if copied}<Check aria-hidden="true"/>{:else}<Copy aria-hidden="true"/>{/if}
            <span class="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
          </Tooltip.Trigger>
          <Tooltip.Content>{copied ? "Copied" : "Copy draft"}</Tooltip.Content>
        </Tooltip.Root>
      {:else}
        <Button variant="primary" class="min-h-11 rounded-full px-4 font-semibold max-sm:grow" onclick={copy}>
          {#if copied}<Check aria-hidden="true"/>Copied{:else}<Copy aria-hidden="true"/>Copy draft{/if}
        </Button>
      {/if}
      {#if link}
        <Button href={link} variant="primary" class="min-h-11 rounded-full px-4 font-semibold max-sm:grow">Open draft in T3 <ArrowUpRight aria-hidden="true" /></Button>
      {/if}
    </div>
    <output class="sr-only">{copied ? "Copied" : ""}</output>
  </Dialog.Content>
</Dialog.Root>
