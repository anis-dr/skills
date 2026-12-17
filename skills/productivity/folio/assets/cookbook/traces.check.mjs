import assert from "node:assert/strict";

export async function probe(p, agent) {
  const picker = (await agent.snapshot()).find(item => item.label === "Read from cache");
  assert(picker, "Cache picker missing from UI SDK");
  await agent.act(picker.ref, "setValue", "photo");
  await p.getByText("240 ms", { exact: true }).waitFor();
  await agent.act("Download order", "move", "Photo", 2);
  await p.getByText("Two files ready in 270 ms").waitFor();
}

export default async function traces(p) {
  const text = el => el.innerText().then(s => s.trim());
  const activate = el => p.viewportSize().width < 600 ? el.tap() : el.click();
  const cache = p.getByRole("combobox", { name: "Read from cache" });
  const result = p.locator("output").first();
  const print = p.getByRole("row").last().locator(".span-bar");
  const position = () => print.evaluate(el => {
    const bar = getComputedStyle(el, "::before");
    return [bar.left, bar.width].map(value => Math.round(parseFloat(value) / el.getBoundingClientRect().width * 1000) / 10);
  });
  assert.equal(await text(result), "480 ms");
  assert.deepEqual(await position(), [87.5, 12.5]);
  assert.match(await text(p.getByRole("row").filter({ has: p.locator(".critical") })), /Photo/);
  await cache.fill("pho");
  await cache.press("ArrowDown");
  await cache.press("Enter");
  assert.equal(await text(result), "240 ms");
  assert.deepEqual(await position(), [37.5, 12.5]);
  assert.match(await text(p.getByRole("row").filter({ has: p.locator(".critical") })), /Typeface/);
  await activate(p.getByRole("treeitem", { name: "Typeface" }));
  assert.match(await text(p.getByRole("row", { selected: true })), /Typeface/);
  await p.getByRole("treeitem", { name: "Load" }).press("ArrowLeft");
  assert.equal(await p.getByRole("row").count(), 2);
  await p.getByRole("treeitem", { name: "Load" }).press("ArrowRight");
  assert.equal(await p.getByRole("row").count(), 5);
  const note = p.getByRole("textbox", { name: "Note" });
  await activate(note);
  await note.pressSequentially("@ph");
  await p.getByRole("option", { name: "Photo", exact: true }).waitFor();
  await note.press("Enter");
  await p.getByText("Files mentioned · Photo").waitFor();
  await note.press("ControlOrMeta+a");
  await note.press("Backspace");
  await p.getByText("Files mentioned · None").waitFor();
  const file = p.getByRole("listbox", { name: "Download order" }).getByRole("option", { name: /Photo/ });
  for (const key of ["Space", "End", "Escape"]) await file.press(key);
  assert.equal(await text(p.locator("output").last()), "Two files ready in 600 ms");
  for (const key of ["Space", "End", "Space"]) await file.press(key);
  assert.equal(await text(p.locator("output").last()), "Two files ready in 270 ms");
}
