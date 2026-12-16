import assert from "node:assert/strict";

export async function checkControls(p, agent) {
  const result = () => p.locator("output").innerText();
  const by = (role, name) => p.getByRole(role, { name, exact: true });
  const button = name => by("button", name);
  const hasFocus = control => control.evaluate(el => el === document.activeElement);
  const entries = await agent.snapshot();
  for (const name of ["Copies", "Copy count", "Bleed", "Side", "Format"]) {
    assert(entries.some(item => item.label === name), "Missing agent label " + name);
  }
  await agent.act("Copies", "setValue", 4);
  assert.match(await result(), /^4 /);
  const copies = p.getByLabel("Copies", { exact: true });
  await copies.fill("");
  await copies.press("Enter");
  assert.match(await result(), /^4 /);
  await button("Increase Copies").click();
  assert.match(await result(), /^5 /);
  await by("slider", "Copy count").press("End");
  assert.match(await result(), /^6 /);
  assert.equal(await by("progressbar", "Batch").getAttribute("aria-valuenow"), "6");
  await by("checkbox", "Proof").press("Space");
  await by("switch", "Bleed").press("Space");
  await button("Pin").click();
  assert.equal(await button("Pin").getAttribute("aria-pressed"), "true");
  await button("Text").click();
  await button("Marks").click();
  await by("radio", "SVG").click();
  const ink = by("combobox", "Ink");
  await ink.press("Enter");
  await by("option", "Blue").click();
  assert(await hasFocus(ink));
  assert.equal((await result()).trim(), "6 blue svg proof bleed text,marks");
  await by("tab", "Back").click();
  await p.getByText("Credits").waitFor();
  await button("Paper").press("Space");
  await p.getByText("Recycled stock").waitFor();
  await button("Dimensions").click();
  await p.getByText("210 × 297 mm").waitFor();
  await p.keyboard.press("Escape");
  await p.getByText("210 × 297 mm").waitFor({ state: "hidden" });
  assert(await hasFocus(button("Dimensions")));
  await button("Review").press("Enter");
  const dialog = by("dialog", "Review print");
  await dialog.waitFor();
  await button("Done").click();
  await dialog.waitFor({ state: "hidden" });
  assert(await hasFocus(button("Review")));
  await button("Trim").hover();
  await p.getByRole("tooltip").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("tooltip").waitFor({ state: "hidden" });
}
