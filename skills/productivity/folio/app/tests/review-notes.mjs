import assert from "node:assert/strict";

export async function checkReviewNotes(page, agent) {
  const button = name => page.getByRole("button", { name, exact: true });
  const field = page.getByRole("textbox", { name: "Editable draft" });
  const link = page.getByRole("link", { name: "Open draft in T3" });
  const close = async () => {
    await button("Close").click();
    await field.waitFor({ state: "hidden" });
  };

  assert((await agent.snapshot()).some(item => item.component === "dialog" && item.label === "Notes"));
  await page.locator("section p").evaluate(el => window.getSelection().selectAllChildren(el));
  await button("Quote selection").waitFor();
  await page.evaluate(() => window.getSelection().removeAllRanges());
  await button("Add note").waitFor();
  await page.locator("pre code").evaluate(code => window.getSelection().selectAllChildren(code));
  await button("Quote selection").click();
  const first = "example/store #42 @ abc1234\n\nPublish · Online\nhead · src/send.ts:16-17\n> await publish(id);\n> return receipt;\n";
  assert.equal(await field.inputValue(), first);
  await page.keyboard.insertText("What about A & B? #1");
  await page.keyboard.press("Escape");
  await field.waitFor({ state: "hidden" });
  assert(await button("Edit draft").evaluate(el => document.activeElement === el));

  await page.setViewportSize({ width: 320, height: 640 });
  await button("Toggle queue").click();
  const launcher = await button("Add note").boundingBox();
  assert.equal(launcher.width, launcher.height);
  assert(launcher.width >= 44);
  await button("Add note").click();
  const second = first + "What about A & B? #1\n\nPublish · Queue offline\nsrc/send.ts:14-17\n";
  assert.equal(await field.inputValue(), second);
  assert(await page.locator("[data-notes]").isHidden());
  await field.press("Enter");
  assert.equal(await field.inputValue(), second + "\n");
  const edited = second.replace("What about", "Why") + "Et après ? حجز";
  await field.fill(edited);
  const url = new URL(await link.getAttribute("href"));
  assert.equal(url.protocol, "t3code:");
  assert.equal(url.host, "threads");
  assert.equal(url.pathname, "/test-env/test-thread");
  assert.deepEqual([...url.searchParams], [["prompt", edited]]);
  assert(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
  const copyBounds = await button("Copy draft").boundingBox();
  const draftBounds = await link.boundingBox();
  assert.equal(copyBounds.y, draftBounds.y);
  assert(copyBounds.width >= 44 && copyBounds.height >= 44 && draftBounds.height >= 44);

  // Keep the test out of the user's real clipboard and desktop app.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    configurable: true, value: { writeText: text => window.copied = text },
  }));
  await button("Copy draft").click();
  assert.equal(await page.evaluate(() => window.copied), edited);
  assert.deepEqual(await link.boundingBox(), draftBounds);
  await close();
  await button("Edit draft").click();
  assert.equal(await field.inputValue(), edited);

  await field.fill("x".repeat(8000));
  assert.equal(await link.count(), 1);
  await field.fill("x".repeat(8001));
  assert.equal(await link.count(), 0);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await button("Copy draft").click();
  assert(await field.evaluate(el => el.selectionStart === 0 && el.selectionEnd === 8001));
  await field.fill("");
  assert(await button("Copy draft").isDisabled());
  assert.equal(await link.count(), 0);
  await close();

  for (const mode of ["Invalid target", "Shared copy"]) {
    await button(mode).click();
    await page.locator("section p").click();
    await button("Add note").click();
    assert.equal(await link.count(), 0);
    assert(await button("Copy draft").isEnabled());
    await close();
  }
}
