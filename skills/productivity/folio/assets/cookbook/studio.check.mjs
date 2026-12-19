import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export async function probe(p, agent) {
  const frame = p.getByRole("slider", { name: "Frame the cable car" });
  const crop = await frame.getAttribute("aria-valuetext");
  await agent.act("Frame the cable car", "setZoom", 2);
  assert.notEqual(await frame.getAttribute("aria-valuetext"), crop);
  await agent.act("Resize the photo", "setLayout", [65, 35]);
  assert.equal(await p.locator("canvas").getAttribute("height"), "280");
  await agent.act("Paper color", "setValue", "#16435a");
  assert.equal(await p.getByRole("textbox", { name: "Paper color" }).inputValue(), "#16435a");
}

export default async function checkStudio(p) {
  const touch = await p.evaluate(() => navigator.maxTouchPoints > 0);
  const activate = el => touch ? el.tap() : el.click();
  const role = (type, name) => p.getByRole(type, { name, exact: true });
  const selection = role("slider", "Frame the cable car");
  const zoom = role("slider", "Zoom");
  const divider = role("separator", "Resize the photo");
  const color = role("textbox", "Paper color");
  const greeting = role("textbox", "Greeting");
  const strip = p.locator("canvas");
  const preset = role("option", "Twilight");
  const crop = () => selection.getAttribute("aria-valuetext");

  async function drag(el, dx, dy) {
    await el.scrollIntoViewIfNeeded();
    const box = await el.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    if (touch) {
      const session = await p.context().newCDPSession(p);
      const send = (type, touchPoints) => session.send("Input.dispatchTouchEvent", { type, touchPoints });
      try {
        await send("touchStart", [{ x, y }]);
        await send("touchMove", [{ x: x + dx, y: y + dy }]);
        await send("touchEnd", []);
      } finally {
        await session.detach();
      }
    } else {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + dx, y + dy, { steps: 4 });
      await p.mouse.up();
    }
  }

  async function checkProportions() {
    const error = await strip.evaluate(canvas => {
      const { width, height } = canvas.getBoundingClientRect();
      return Math.abs(width * canvas.height / canvas.width - height);
    });
    assert(error < 2, "The greeting strip is stretched in the preview");
    // The cropper's ResizeObserver updates the selection after the divider changes.
    const panels = [await selection.elementHandle(), await strip.elementHandle()];
    await p.waitForFunction(([photo, greeting]) => {
      const width = photo.getBoundingClientRect().width;
      return width > 0 && Math.abs(width - greeting.getBoundingClientRect().width) < 2;
    }, panels).catch(error => {
      throw new Error("Preview panels have different widths: " + error.message, { cause: error });
    });
  }
  await checkProportions();
  const original = await crop();
  const initialZoom = await zoom.inputValue();
  await drag(selection, 28, 0);
  assert.notEqual(await crop(), original, "Panning didn't change the crop");
  await zoom.press("ArrowRight");
  assert(Number(await zoom.inputValue()) > Number(initialZoom));

  await drag(divider, 0, -25);
  assert(Number(await divider.getAttribute("aria-valuenow")) < 75);
  await divider.press("Home");
  await divider.press("Shift+ArrowDown");
  assert.equal(await divider.getAttribute("aria-valuenow"), "65");
  assert.equal(await strip.getAttribute("height"), "280");
  await checkProportions();
  assert.deepEqual(await strip.evaluate(el => [...el.getContext("2d").getImageData(0, 0, 1, 1).data]),
    [250, 233, 200, 255], "Resizing erased the greeting strip");

  await role("slider", "Saturation and brightness").press("ArrowDown");
  assert.notEqual(await color.inputValue(), "#fae9c8");
  await activate(preset);
  assert.equal(await preset.getAttribute("aria-selected"), "true");
  assert.equal(await color.inputValue(), "#16435a");
  await role("slider", "Hue").press("Shift+ArrowRight");
  assert.notEqual(await color.inputValue(), "#16435a");
  await color.fill("#dfc");
  await color.press("Enter");
  assert.equal(await color.inputValue(), "#ddffcc");
  await greeting.fill("See you at the top");
  assert.match(await strip.getAttribute("aria-label"), /See you at the top/);

  const [download] = await Promise.all([p.waitForEvent("download"), activate(role("button", "Save PNG"))]);
  assert.equal(download.suggestedFilename(), "alpine-postcard.png");
  const png = await readFile(await download.path());
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  const result = await strip.evaluate(async (preview, data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    const panel = ctx.getImageData(0, 520, 1200, 280).data;
    const photo = ctx.getImageData(600, 519, 1, 1).data[3];
    ctx.drawImage(preview, 0, 0);
    const expected = ctx.getImageData(0, 0, 1200, 280).data;
    return {
      size: [image.width, image.height],
      photo,
      paper: [...panel.slice(0, 4)],
      matches: panel.every((byte, i) => byte === expected[i]),
    };
  }, png.toString("base64"));
  assert.deepEqual(result, { size: [1200, 800], photo: 255, paper: [221, 255, 204, 255], matches: true });

  await activate(role("button", "Reset"));
  assert.equal(await crop(), original);
  assert.equal(await divider.getAttribute("aria-valuenow"), "75");
  assert.equal(await color.inputValue(), "#fae9c8");
  assert.equal(await greeting.inputValue(), "Wish you were here");
}
