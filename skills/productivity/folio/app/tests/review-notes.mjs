import assert from "node:assert/strict";
import { devices } from "playwright-core";

export async function checkReviewNotes(page, agent) {
  const button = name => page.getByRole("button", { name, exact: true });
  const click = name => button(name).click();
  const field = page.getByRole("textbox", { name: "Comment text" });
  const link = page.getByRole("link", { name: "Open draft in T3" });
  const dialog = page.getByRole("dialog", { name: /^\d+ comments?$/ });
  const select = locator => locator.evaluate(el => window.getSelection().selectAllChildren(el));
  const close = async name => {
    await click(name);
    await field.waitFor({ state: "hidden" });
  };
  const dismiss = async () => {
    await click("Close comments");
    await dialog.waitFor({ state: "hidden" });
  };
  const prompt = async () => {
    const url = new URL(await link.getAttribute("href"));
    assert.equal(url.protocol, "t3code:");
    assert.equal(url.host, "threads");
    assert.equal(url.pathname, "/test-env/test-thread");
    assert.deepEqual([...url.searchParams.keys()], ["prompt"]);
    return url.searchParams.get("prompt");
  };

  const launcherButton = button("Add comment");
  const initial = page.viewportSize();
  const wide = await launcherButton.boundingBox();
  await page.setViewportSize({width: 930, height: 790});
  const compact = await launcherButton.boundingBox();
  const column = await page.locator("section").boundingBox();
  assert(wide.width > compact.width && compact.x >= column.x + column.width);
  await page.setViewportSize(initial);
  await launcherButton.press("Enter");
  await button("Cancel placement").waitFor();
  assert.match(await page.locator("[data-notes] [role=status]").innerText(), /Enter to place a comment/);
  assert(await page.locator("h1").evaluate(el => document.activeElement === el));
  await page.keyboard.press("Escape");
  await button("Add comment").waitFor();
  assert(await button("Add comment").evaluate(el => document.activeElement === el));
  await button("Add comment").press("Enter");
  await page.locator("section p").press("Enter");
  assert(await button("Done").isDisabled());
  await close("Close comment");
  assert.equal(await page.locator("[data-pin]").count(), 0);

  // A click in placement mode must not activate the underlying example.
  await click("Add comment");
  await click("Toggle queue");
  await field.waitFor();
  assert.equal(await field.inputValue(), "");
  assert.equal(await page.locator("section").getAttribute("data-state"), "Online");
  await page.keyboard.insertText("A & B? #1");
  assert.equal(await field.inputValue(), "A & B? #1");
  assert((await agent.snapshot()).some(item => item.component === "popover" && item.label.includes("Email delivery")));
  await close("Done");
  const pin = await button("Edit comment 1").boundingBox();
  assert(pin.y + pin.height <= (await button("Toggle queue").boundingBox()).y);

  await page.setViewportSize({ width: 320, height: 640 });
  await click("Toggle queue");
  const launcher = await button("Add comment").boundingBox();
  assert(launcher.width >= 44 && launcher.height >= 44);
  await select(page.locator("section p"));
  await button("Comment on selection").waitFor();
  await page.evaluate(() => window.getSelection().removeAllRanges());
  await button("Add comment").waitFor();
  await select(page.locator("pre code"));
  await click("Comment on selection");
  await field.waitFor();
  assert.equal(await field.inputValue(), "");
  assert(await button("Keep quote").isEnabled());
  await field.press("Enter");
  assert.equal(await field.inputValue(), "\n");
  await field.fill("Et après ? حجز");
  await close("Done");
  await click("Review 2 comments");
  const first = "example/store #42 @ abc1234\n\n1. Email delivery · Online\nsrc/send.ts:14-17\n> Toggle queue\n";
  const second = "\n\n2. Email delivery · Queue offline\nhead · src/send.ts:16-17\n> await queueEmail(id);\n> return receipt;\nEt après ? حجز";
  const combined = first + "A & B? #1" + second;
  assert.equal(await prompt(), combined);
  assert((await agent.snapshot()).some(item => item.component === "dialog" && item.label === "2 comments"));
  // An edit button's accessible name must not replace the reader's words.
  assert.match(await dialog.ariaSnapshot(), /A & B\? #1/);
  assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  const context = dialog.locator("details").first();
  await context.locator("summary").click();
  assert.match(await context.innerText(), /Online/);
  await context.locator("summary").click();
  const copy = await button("Copy draft").boundingBox();
  const draft = await link.boundingBox();
  assert.equal(copy.y, draft.y);
  assert(copy.width >= 44 && copy.height >= 44 && draft.height >= 44);

  // Keep the test out of the user's real clipboard and desktop app.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    configurable: true, value: { writeText: text => window.copied = text },
  }));
  await click("Copy draft");
  assert.equal(await page.evaluate(() => window.copied), combined);
  assert.deepEqual(await link.boundingBox(), draft);
  await click("Go to comment 1");
  assert.equal(await field.inputValue(), "A & B? #1");
  await field.fill("Changed");
  await page.keyboard.press("Escape");
  await field.waitFor({ state: "hidden" });
  await click("Review 2 comments");
  assert.equal(await prompt(), first + "Changed" + second);
  await dismiss();
  await click("Edit comment 2");
  assert.equal(await field.inputValue(), "Et après ? حجز");
  await close("Remove comment");

  for (const length of [8000, 8001]) {
    await click("Edit comment 1");
    await field.fill("x".repeat(length - first.length));
    await close("Done");
    await click("Review 1 comment");
    if (length === 8000) assert.equal((await prompt()).length, length);
    else {
      assert.equal(await link.count(), 0);
      await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
      await click("Copy draft");
      assert(await page.locator("textarea[readonly]").evaluate(el => el.selectionStart === 0 && el.selectionEnd === 8001));
      await click("Select all");
      assert(await page.locator("textarea[readonly]").evaluate(el => el.selectionEnd === 8001));
    }
    await dismiss();
  }
  await click("Edit comment 1");
  await close("Remove comment");
  assert(await button("Add comment").evaluate(el => document.activeElement === el));
  await select(page.locator("section p"));
  await click("Comment on selection");
  await close("Close comment");
  assert.equal(await page.locator("[data-pin]").count(), 0);
  await select(page.locator("section p"));
  await click("Comment on selection");
  await close("Keep quote");
  await click("Review 1 comment");
  assert((await prompt()).endsWith("> The customer gets a receipt when the order is saved."));
  await dismiss();
  for (const mode of ["Invalid target", "Shared copy"]) {
    await click(mode);
    await click("Review 1 comment");
    assert.equal(await link.count(), 0);
    assert(await button("Copy draft").isEnabled());
    await dismiss();
  }

  const phone = await page.context().browser().newPage({
    offline: true, hasTouch: true, reducedMotion: "reduce", viewport: { width: 390, height: 740 },
  });
  try {
    phone.setDefaultTimeout(5000);
    await phone.goto(page.url());
    await phone.waitForFunction(() => !!window.__folioProbe);
    await checkTouch(phone);
    await phone.reload();
    await phone.waitForFunction(() => !!window.__folioProbe);
    await checkKeyboard(phone);
  } finally {
    await phone.close();
  }

  const hosted = "https://app.t3.codes";
  const local = "t3code://threads";
  for (const [device, touchPoints, base] of [
    ["iPhone 13", 5, hosted],
    ["iPad Pro 11", 5, hosted],
    ["Desktop Safari", 5, hosted], // iPadOS requesting desktop sites
    ["Desktop Safari", 0, local],
    ["Pixel 7", 5, local],
  ]) {
    const { userAgent, viewport } = devices[device];
    const preview = await page.context().browser().newPage({
      offline: true, reducedMotion: "reduce", userAgent, viewport, hasTouch: touchPoints > 0,
    });
    try {
      preview.setDefaultTimeout(5000);
      await preview.addInitScript(points => {
        Object.defineProperty(navigator, "maxTouchPoints", { value: points });
        Object.defineProperty(navigator, "clipboard", { value: undefined });
      }, touchPoints);
      await preview.goto(page.url());
      await preview.waitForFunction(() => !!window.__folioProbe);
      await checkDraftLink(preview, base);
    } finally {
      await preview.close();
    }
  }
}

async function checkDraftLink(page, base) {
  const click = name => page.getByRole("button", { name, exact: true }).click();
  const note = "A & B? #1 + 50%\nEt après ? حجز";
  await click("Add comment");
  await click("Toggle queue");
  await page.getByRole("textbox", { name: "Comment text" }).fill(note);
  await click("Done");
  await click("Review 1 comment");

  // T3's file preview intercepts top-frame web links. Inspect the anchor without opening it.
  const link = page.getByRole("link", { name: "Open draft in T3" });
  assert(await link.evaluate(el => el instanceof HTMLAnchorElement && (!el.target || el.target === "_self")));
  const href = await link.getAttribute("href");
  const draft = "example/store #42 @ abc1234\n\n1. Email delivery · Online\nsrc/send.ts:14-17\n> Toggle queue\n" + note;
  assert.equal(href, `${base}/test-env/test-thread?prompt=${encodeURIComponent(draft)}`);
  await click("Copy draft");
  assert.equal(await page.locator("textarea[readonly]").inputValue(), new URL(href).searchParams.get("prompt"));
}

async function checkTouch(phone) {
  const tap = name => phone.getByRole("button", { name, exact: true }).tap();
  const field = phone.getByRole("textbox", { name: "Comment text" });
  const passage = phone.locator("section p");
  const sheet = phone.locator('[data-presentation="sheet"]');
  const pins = phone.locator("[data-pin]");
  await tap("Add comment");
  await passage.tap();
  await field.waitFor();
  await phone.keyboard.insertText("First note");
  assert.equal(await field.inputValue(), "First note");
  // Shrink the available height while the editor has focus, as a phone keyboard does.
  await phone.setViewportSize({ width: 390, height: 330 });
  await phone.waitForFunction(() => {
    const target = document.querySelector("section p").getBoundingClientRect();
    const marker = document.querySelector("[data-pin]").getBoundingClientRect();
    const editor = document.querySelector('[data-presentation="sheet"]').getBoundingClientRect();
    return marker.top >= 0 && marker.bottom <= target.top && target.bottom <= editor.top && editor.bottom <= window.innerHeight + 1;
  });
  await tap("Done");
  await field.waitFor({ state: "hidden" });
  await phone.setViewportSize({ width: 390, height: 740 });
  await tap("Add comment");
  await passage.tap();
  await field.fill("Second note");
  await field.press("Control+Enter");
  await field.waitFor({ state: "hidden" });
  const first = await pins.first().boundingBox();
  const second = await pins.last().boundingBox();
  assert(Math.abs(first.x - second.x) >= first.width);
  await tap("Review 2 comments");
  await sheet.waitFor();
  assert(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
  await tap("Go to comment 1");
  assert.equal(await field.inputValue(), "First note");
  await tap("Remove comment");
  await field.waitFor({ state: "hidden" });
  await tap("Edit comment 1");
  assert.equal(await field.inputValue(), "Second note");
}

// In WKWebView the keyboard shrinks only the visual viewport. Start at the
// document end, where adding temporary scroll space used to lose the reader's place.
async function checkKeyboard(phone) {
  await phone.addStyleTag({ content: "section { margin-top: 1100px } main { padding-bottom: 160px }" });
  const position = await phone.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    return { y: scrollY, height: document.documentElement.scrollHeight };
  });
  assert(position.y > 0);
  const passage = phone.locator("section p");
  const original = await passage.boundingBox();
  const tap = name => phone.getByRole("button", { name, exact: true }).tap();
  await tap("Add comment");
  await passage.tap();
  const field = phone.getByRole("textbox", { name: "Comment text" });
  await field.fill("Check the receipt");
  for (const height of [660, 400, 360, 400, 660, 400]) {
    await phone.evaluate(height => {
      Object.defineProperty(visualViewport, "height", { configurable: true, value: height });
      visualViewport.dispatchEvent(new Event("resize"));
    }, height);
    await phone.waitForFunction(({ height, original }) => {
      const sheet = document.querySelector('[data-presentation="sheet"]').getBoundingClientRect();
      const passage = document.querySelector("section p").getBoundingClientRect();
      const expected = Math.min(original.y, sheet.top - 8 - original.height);
      return Math.abs(sheet.bottom - height) < 1 && Math.abs(passage.top - expected) < 1;
    }, { height, original });
    assert.deepEqual(await phone.evaluate(() => ({ y: scrollY, height: document.documentElement.scrollHeight })), position);
    assert(await field.evaluate(el => document.activeElement === el));
  }
  await tap("Done");
  await field.waitFor({ state: "hidden" });
  assert.deepEqual(await passage.boundingBox(), original);
  assert.equal(await phone.evaluate(() => scrollY), position.y);
}
