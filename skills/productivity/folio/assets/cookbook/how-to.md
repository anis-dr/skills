---
date: 2026-12-13
toc: false
---

# Share a Folio page offline

The recipient needs one HTML file. To try the build, start in the Folio skill folder with Bun installed. The first build needs a connection to install dependencies.

::: steps
1. **Save a source file**

   Create `note.md` in your working folder. Give it a title and a creation date.

   ```markdown
   ---
   date: 2026-12-13
   ---

   # The ferry leaves from Pier 4

   On Monday the 07:30 sailing moves to Pier 4.
   The return trip still docks at Pier 2.
   ```
2. **Build the page**

   Run this from the skill folder, using the path to your source file.

   ```bash
   bun scripts/build.ts /path/to/note.md
   ```

   Bun prints the path and size of `note.html`. The new file sits next to `note.md`.
3. **Test a copy**

   Copy just the HTML to an empty folder. Disconnect from the network and open the copy in a browser. Switch themes and narrow the window to phone width. Check that every figure still appears.
:::

## If an image disappears

A relative image URL still points to a separate file. For a masthead logo, set `logo: ./mark.svg` in the source. Folio embeds it during the build.

For an image inside a Svelte component, let the builder inline the file.

```svelte
<script>
  import pier from "./pier.webp?inline";
</script>

<img src={pier} alt="Pier 4 is the first ramp east of the ticket office." />
```

Rebuild and replace the test copy. Send the HTML as a file attachment. Keep the source and its assets for the next edit.
