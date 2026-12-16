<script lang="ts">
  import "../app.css";
  import Doc, { metadata } from "$doc";

  if (import.meta.env.FOLIO_PROBE && !import.meta.env.SSR) {
    void import("../probe");
  }

  const masthead = metadata.folioMasthead;
</script>

<svelte:head><title>{metadata.title}</title></svelte:head>

{#snippet scheme()}
  <button type="button" class="scheme">
    <span class="to-dark">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
        <circle cx="8" cy="8" r="3"/>
        <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"/>
      </svg>
      <span class="visually-hidden">Switch to dark theme</span>
    </span>
    <span class="to-light">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">
        <path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/>
      </svg>
      <span class="visually-hidden">Switch to light theme</span>
    </span>
  </button>
{/snippet}

{#if !masthead}
  {@render scheme()}
{/if}
<div class="page">
  <main>
    {#if masthead}
      <div class="doc-masthead">
        <div class="doc-brand">
          {#if masthead.logo}
            <img src={masthead.logo} alt="" />
          {:else if masthead.logo !== false}
            <svg viewBox="0 0 28 26" fill="currentColor" aria-hidden="true">
              <path d="M1 7 14 .8 27 7 14 13.2ZM1 12.7l3.7-1.76 9.3 4.43 9.3-4.43 3.7 1.76-13 6.2ZM1 18.4l3.7-1.76 9.3 4.43 9.3-4.43 3.7 1.76-13 6.2Z"/>
            </svg>
          {/if}
          {#if masthead.brand}<span>{masthead.brand}</span>{/if}
        </div>
        <div class="doc-tools">
          {#if masthead.date}<time datetime={masthead.date.iso}>{masthead.date.label}</time>{/if}
          {@render scheme()}
        </div>
      </div>
    {/if}
    <Doc />
  </main>
</div>
