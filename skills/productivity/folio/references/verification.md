# Verify the file a reader opens

Run the builder with `--verify`. It needs Node and local Chrome or Chromium. Set `CHROME_PATH` to the browser executable if the builder cannot find it. From the Folio folder, try the [print trace](../assets/cookbook/traces.svx).

```bash
bun scripts/build.ts assets/cookbook/traces.svx --verify assets/cookbook/traces.check.mjs
```

The builder writes the HTML beside the source. It opens the file offline at 375, 390, 520 and 1280 CSS pixels in both themes, with touch on the three smaller screens. It checks the viewport, page overflow, images, local anchors, diagram labels, page errors and requests for other files. A failed check exits with an error. Fix the source and rerun before sharing the HTML.

## Test the claim

For an interactive page, put a trusted `.check.mjs` file beside the source and pass its path after `--verify`. The default function receives a fresh Playwright page for each width and theme. Use a role and accessible name to find the control. Check a result the reader can see.

```js
import assert from "node:assert/strict";

export default async function check(page) {
  const time = page.locator("output").first();
  assert.equal(await time.innerText(), "480 ms");
  const cache = page.getByRole("combobox", { name: "Read from cache" });
  await cache.fill("pho");
  await cache.press("ArrowDown");
  await cache.press("Enter");
  assert.equal(await time.innerText(), "240 ms");
}
```

The [complete test](../assets/cookbook/traces.check.mjs) also checks shared selection, mentions and a canceled move. The [postcard test](../assets/cookbook/studio.check.mjs) checks preview proportions and reads the exported PNG. With no checks file, the builder cannot tell whether a calculation is correct. Inspect the design, copy and intermediate states as well.

## Verify motion and geometry

[Watch the recording](interaction-design.md#watch-a-complete-run) at phone and desktop widths. Pause just before and just after an arrival, then scrub backward. Check the receiving state and the position of the moving object together. Rotate the viewport midway and make sure paths still meet their ports.

Test the physical measurement behind the claim. The [printer check](../assets/cookbook/traces.check.mjs) measures the rendered print bar before and after caching the photo. Both times, 60 ms occupies one eighth of the ruler. A test of the total alone would miss an axis that rescaled itself.

## Exercise components through UI SDK

For `.svx`, the verifier also builds a temporary copy with UI SDK's agent and testing helpers. It inspects mounted controls and runs keyboard and accessibility checks on supported, visible patterns. A page can have zero matching patterns. The verifier removes the temporary copy. The reader's HTML has no agent bridge.

Export an optional `probe` function in the same checks file to exercise a component by its label or the reference returned by `agent.snapshot()`. This runs once on the temporary copy. Assert the result after each action.

```js
export async function probe(page, agent) {
  await agent.act("Read from cache", "setValue", "photo");
  await page.getByText("240 ms", { exact: true }).waitFor();
}
```

For changes to the library, run `node app/checks.mjs --rebuild` from the Folio folder. This rebuilds the cookbook and showcase, checks the shared controls and exercises the examples with and without JavaScript. The diagram fixtures require D2 with TALA.

For pull requests, the browser suite runs on all examples. The runner rebuilds the examples that need only Bun and uses the committed HTML for the three pages that need TALA. Rebuild those locally when their sources change.
