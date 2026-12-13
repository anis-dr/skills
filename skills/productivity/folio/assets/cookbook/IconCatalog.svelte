<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import Search from "@lucide/svelte/icons/search";
  import Copy from "@lucide/svelte/icons/copy";
  import Check from "@lucide/svelte/icons/check";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import { Button } from "$ui/button";
  import { Icon, type CatalogItem } from "$ui/icon";
  import { Input } from "$ui/input";
  import { Switch } from "$ui/switch";
  import * as Select from "$ui/select";
  import packed from "$icons/catalog";

  const collections = [
    ["", "All sets"], ["aws", "AWS"], ["azure", "Azure"], ["gcp", "Google Cloud"],
    ["k8s", "Kubernetes"], ["tech", "Products"], ["lucide", "Lucide"]
  ];
  const picks = [
    "aws:s3", "aws:s3-bucket", "aws:lambda", "gcp:cloud-run", "azure:function-apps", "k8s:pod",
    "tech:convex", "tech:vercel", "tech:postgresql", "tech:redis", "tech:supabase", "lucide:server",
    "aws:s3-object", "aws:sqs", "aws:sqs-message", "aws:dynamodb", "aws:ec2", "aws:cloudfront",
    "gcp:cloud-storage", "gcp:bigquery", "azure:storage-accounts", "k8s:service", "k8s:deployment",
    "lucide:database", "lucide:file-image", "lucide:cloud-upload", "lucide:user-round", "lucide:layers",
  ];
  const pageSize = 12;
  const normalize = (s: string) => s.toLowerCase().replace(/[-_:]/g, " ").trim();
  type Result = CatalogItem & { search: string; name: string };
  let entries = $state.raw<Result[]>([]);
  let query = $state("");
  let family = $state("");
  let page = $state(0);
  let choice = $state("");
  let monochrome = $state(false);
  let error = $state(false);
  let copied = $state("");
  let manual = $state("");
  let timer: ReturnType<typeof setTimeout>;

  function shortName(item: CatalogItem) {
    if (item.key === "aws:s3") return "Amazon S3";
    return item.title.replace(/^Amazon Simple Storage Service(?: S3)?/, "S3").replace(/^Amazon Simple Queue Service(?: SQS)?/, "SQS");
  }

  onMount(() => {
    async function unpack() {
      const bytes = Uint8Array.from(atob(packed), c => c.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      const all: CatalogItem[] = await new Response(stream).json();
      const order = new Map(picks.map((key, index) => [key, index]));
      const rank = (key: string) => order.get(key) ?? picks.length;
      const groups = new Map(collections.map(([id, name]) => [id, name]));
      entries = all.map(item => ({
        ...item,
        name: shortName(item),
        search: normalize([item.key, item.title, item.tags, groups.get(item.key.split(":")[0])].join(" ")),
      })).sort((a, b) => rank(a.key) - rank(b.key) || a.key.localeCompare(b.key));
    }
    unpack().catch(() => { error = true; });
  });
  onDestroy(() => clearTimeout(timer));

  let results = $derived.by(() => {
    const term = normalize(query.replace(/:mono$/i, ""));
    const words = term.split(/\s+/);
    const matches = family ? entries.filter(item => item.key.startsWith(family + ":")) : entries;
    if (!term) return matches;
    const rank = (item: Result) => {
      if (normalize(item.key) === term || normalize(item.name) === term) return 0;
      if (normalize(item.key.split(":")[1]) === term) return 1;
      if (normalize(item.name).startsWith(term)) return 2;
      return 3;
    };
    const buckets: Result[][] = [[], [], [], []];
    for (const item of matches) {
      if (words.every(w => item.search.includes(w))) buckets[rank(item)].push(item);
    }
    return buckets.flat();
  });
  let start = $derived(page * pageSize);
  let visible = $derived(results.slice(start, start + pageSize));
  let selected = $derived(visible.find(item => item.key === choice) ?? visible[0]);
  let key = $derived(selected ? selected.key + (monochrome && selected.mono ? ":mono" : "") : "");
  const art = (item: CatalogItem) => monochrome && item.mono ? { light: item.mono, mask: true } : item;

  function select(next = "") {
    choice = next;
    copied = manual = "";
  }
  function reset() {
    page = 0;
    select();
  }

  const formats = ["D2", "Svelte"] as const;
  async function copy(kind: "name" | "D2" | "Svelte") {
    if (!selected) return;
    const label = JSON.stringify(selected.name);
    const value = kind === "name" ? key : kind === "D2"
      ? 'service: ' + label + ' {\n  shape: image\n  icon: ' + key + '\n  width: 56\n  height: 56\n  label.near: outside-bottom-center\n}'
      : '<script>\n  import { Icon } from "$ui/icon";\n  import mark from "$icons/' + key + '";\n<\/script>\n\n<Icon icon={mark} size={32} label={' + label + '} />';
    clearTimeout(timer);
    manual = copied = "";
    try {
      await navigator.clipboard.writeText(value);
      copied = kind;
      timer = setTimeout(() => { copied = ""; }, 1600);
    } catch {
      manual = value;
    }
  }
</script>

<div class="library">
  <div class="filters">
    <div class="field">
      <Search size={16} />
      <Input type="search" aria-label="Find an icon" placeholder="Search icons" bind:value={query} oninput={reset} class="h-10 pl-9"/>
    </div>
    <Select.Root type="single" value={family} onValueChange={value => { family = value; reset(); }}>
      <Select.Trigger class="h-10 w-36 data-[size=default]:h-10" aria-label="Icon set">
        {collections.find(c => c[0] === family)?.[1]}
      </Select.Trigger>
      <Select.Content>
        {#each collections as [id, label]}
          <Select.Item value={id} {label}>{label}</Select.Item>
        {/each}
      </Select.Content>
    </Select.Root>
  </div>

  {#if selected}
    <div class="detail">
      <div class="identity">
        <Icon icon={art(selected)} size={46}/>
        <div class="caption">
          <strong title={selected.title}>{selected.name}</strong>
          <button class="key control-focus" title="Copy icon name" aria-label={"Copy " + key} onclick={() => copy("name")}>
            <span>{key}</span>
            {#if copied === "name"}<Check size={14}/>{:else}<Copy size={14}/>{/if}
          </button>
        </div>
      </div>
      <div class="actions">
        {#if selected.mono}
          <label><Switch size="sm" checked={monochrome} onCheckedChange={v => { monochrome = v; select(selected.key); }} />Mono</label>
        {/if}
        {#each formats as kind}
          <Button variant="outline" size="lg" onclick={() => copy(kind)}>
            {#if copied === kind}<Check />Copied{:else}Copy {kind}{/if}
          </Button>
        {/each}
      </div>
    </div>
    {#if manual}
      <textarea readonly aria-label="Copy this snippet" onfocus={e => e.currentTarget.select()} rows={Math.min(8, manual.split("\n").length)} value={manual}></textarea>
    {/if}
    <div class="pager">
      <span>{start + 1}–{start + visible.length} of {results.length.toLocaleString("en-US")}</span>
      <Button variant="ghost" size="icon" aria-label="Previous icons" disabled={!page} onclick={() => { page--; select(); }}><ChevronLeft/></Button>
      <Button variant="ghost" size="icon" aria-label="Next icons" disabled={start + pageSize >= results.length} onclick={() => { page++; select(); }}><ChevronRight/></Button>
    </div>
    <div class="gallery">
      {#each visible as item (item.key)}
        <button class="glyph control-focus" aria-pressed={selected.key === item.key} title={item.key} onclick={() => select(item.key)}>
          <Icon icon={art(item)} size={32}/>
          <span>{item.name}</span>
        </button>
      {/each}
    </div>
  {:else}
    <div class="empty" role="status">
      {#if error}
        Open this file in a browser with gzip decompression support.
      {:else if !entries.length}
        Opening the catalog…
      {:else}
        No matching icons
        <Button variant="outline" onclick={() => { query = family = ""; reset(); }}>Clear filters</Button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .library { font: 450 var(--text-small)/1.35 var(--sans); }
  .filters, .identity, .actions, .detail, .pager, label, .key { display: flex; align-items: center; }
  .filters { gap: 10px; }
  .field { flex: 1; min-width: 0; position: relative; }
  .field :global(svg) { position: absolute; left: 12px; top: 12px; color: var(--muted); pointer-events: none; }
  .detail { gap: 20px; justify-content: space-between; padding: 22px; background: var(--paper); border-radius: var(--radius); margin: 14px 0; border: 1px solid var(--line); }
  .identity { gap: 18px; min-width: 0; }
  .caption { min-width: 0; }
  strong { display: block; font: 590 1.125rem/1.35 var(--sans); letter-spacing: -.025em; }
  .key { gap: 7px; color: var(--ink-2); margin-top: 2px; cursor: pointer; font: .85rem/1.65 var(--mono); max-width: 100%; text-align: left; }
  .key span, strong { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .key :global(svg) { flex: none; }
  .actions, label { gap: 8px; }
  .actions :global(button[data-slot="button"]) { width: 106px; }
  label { margin-right: 10px; font-size: .82rem; }
  textarea { width: 100%; background: var(--code-bg); border-radius: 8px; padding: 10px; font: .8rem/1.55 var(--mono); }
  .pager { gap: 6px; margin-bottom: 8px; }
  .pager span { color: var(--muted); font-variant-numeric: tabular-nums; margin-right: auto; }
  .gallery { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: repeat(2, 118px); gap: 6px; }
  .glyph { display: grid; justify-items: center; align-content: start; gap: 12px; height: 118px; padding: 22px 5px 0; cursor: pointer; border-radius: 11px; }
  .glyph > span:last-child { overflow-wrap: anywhere; font-size: .83rem; line-height: 1.25; letter-spacing: -.01em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  @media (hover: hover) { .glyph:hover { background: var(--tint); } .key:hover { color: var(--ink); } }
  .glyph[aria-pressed="true"] { background: var(--blue-bg); color: var(--blue); }
  .empty { display: grid; justify-items: center; align-content: center; gap: 16px; min-height: 380px; color: var(--ink-2); }
  @media (max-width: 760px) {
    .gallery { grid-template-columns: repeat(4, minmax(0,1fr)); grid-template-rows: repeat(3,118px); }
    .empty { min-height: 560px; }
    .detail { display: grid; grid-template-columns: minmax(0,1fr); gap: 15px; padding: 15px; }
    .actions { justify-content: flex-end; }
    label { margin-right: auto; }
  }
  @media (max-width: 530px) {
    .gallery { grid-template-columns: repeat(3, minmax(0,1fr)); grid-template-rows: repeat(4,96px); gap: 4px; }
    .glyph { height: 96px; padding: 13px 4px 0; gap: 10px; }
    .glyph > span:last-child { font-size: .78rem; }
    .filters :global([data-slot="select-trigger"]) { width: 8rem; font-size: .8rem; }
    .actions :global(button[data-slot="button"]) { padding-inline: 5px; width: 32%; font-size: .8rem; }
    .detail { margin: 12px 0 8px; }
  }
</style>
