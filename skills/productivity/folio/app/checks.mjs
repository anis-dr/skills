// Run from the skill folder with node app/checks.mjs [--rebuild].
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../", import.meta.url));
const sources = ["cookbook", "showcase"].flatMap(dir =>
  readdirSync(resolve(root, "assets", dir)).filter(name => /\.(svx|md)$/.test(name)).map(name => "assets/" + dir + "/" + name)
);
if (process.argv.includes("--rebuild")) {
  for (const file of sources) execFileSync("bun", ["scripts/build.ts", file], { cwd: root, stdio: "inherit" });
}

const executablePath = process.env.CHROME_PATH || [
  chromium.executablePath(), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium-browser",
].find(existsSync);
assert(executablePath, "Set CHROME_PATH to a local Chrome or Chromium executable.");

const slot = (p, name) => p.locator('[data-slot="' + name + '"]');
const button = (el, name) => el.getByRole("button", { name, exact: true });
const activate = el => el.page().viewportSize().width < 600 ? el.tap() : el.click();
const geometry = el => el.evaluate(node => {
  const { x, y, width, height } = node.getBoundingClientRect();
  return [x, y, width, height, window.scrollY].map(Math.round);
});
const center = el => el.evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
const text = el => el.innerText().then(s => s.trim());

async function data(p) {
  const scenario = slot(p, "scenario-calculator");
  await activate(button(scenario, "Increase Seats"));
  assert.equal(await scenario.locator('input').first().inputValue(), "95");
  await activate(button(scenario, "Reset"));
  assert.equal(await scenario.locator('input').first().inputValue(), "90");
  const timeline = slot(p, "zoom-timeline");
  await activate(button(timeline, "Zoom in"));
  await timeline.locator("input").fill("540");
  await activate(button(timeline, "Fit full timeline"));
  assert(await timeline.locator("input").isDisabled());

  const grid = slot(p, "data-grid");
  await center(grid);
  const next = button(grid, "Next page");
  const position = await geometry(next);
  const widths = () => grid.locator("th").evaluateAll(th => th.map(n => n.offsetWidth));
  const columns = await widths();
  async function steady() {
    assert.deepEqual(await geometry(next), position, "Pager or document jumped");
    assert.deepEqual(await widths(), columns, "Columns moved");
  }
  for (const i of [1, 6, 3, 3]) {
    await activate(grid.locator(".record button").nth(i));
    await steady();
  }
  await activate(button(grid, "Waiting"));
  await steady();
  for (let i = 0; i < 4; i++) await activate(next);
  assert.match(await text(grid.locator(".summary")), /29 to 35 of 84/);
  await steady();
  await grid.locator("select").selectOption("day");
  await steady();
  const search = grid.locator("input");
  await search.fill("Wed");
  await activate(next);
  assert.match(await text(grid.locator(".summary")), /8 to 12 of 12/);
  await steady();
  await search.fill("nonexistent");
  assert.equal(await grid.locator(".record").count(), 0);
  await steady();
  await search.fill("");
  await steady();
}

async function explanations(p) {
  const waterfall = slot(p, "waterfall");
  await center(waterfall);
  const bounds = await geometry(waterfall);
  for (const row of await waterfall.locator(".rows button").all()) {
    await activate(row);
    assert.equal(await row.getAttribute("aria-pressed"), "true");
    assert.deepEqual(await geometry(waterfall), bounds, "Waterfall moved");
  }
  const diagram = slot(p, "architecture-diagram");
  const current = view => view.locator("[data-current]").evaluateAll(nodes => nodes.map(n => n.dataset.part).sort());
  const variable = slot(p, "inline-variable").locator(".trigger");
  const time = diagram.locator("[data-part=worker] [data-value]");
  assert.equal(await time.textContent(), "Encode 96 ms");
  await variable.press("End");
  assert.equal(await time.textContent(), "Encode 384 ms");
  await center(diagram);
  const frame = await geometry(diagram);
  await activate(diagram.locator("[data-part=worker] text"));
  assert.deepEqual(await current(diagram), ["worker"]);
  await activate(button(diagram, "Trace"));
  await activate(button(diagram, "Pause"));
  assert.deepEqual(await current(diagram), ["queue"]);
  await activate(button(diagram, "Next hop"));
  assert.deepEqual(await current(diagram), ["worker"]);
  await activate(diagram.getByText("Saved", { exact: true }));
  assert.equal(await time.textContent(), "Skipped");
  assert.deepEqual(await current(diagram), ["api"]);
  assert.equal(await diagram.locator('[data-part="api -> file"][data-lit]').count(), 1);
  await activate(button(diagram, "Next hop"));
  assert.deepEqual(await current(diagram), ["file"]);
  assert.deepEqual(await geometry(diagram), frame, "Request path moved");
  assert.equal(await diagram.locator("svg circle, animateMotion").count(), 0);

  const machine = slot(p, "state-machine");
  await center(machine);
  const box = await geometry(machine);
  const send = name => activate(button(machine.locator(".events"), name));
  for (const event of ["Claim", "Fail", "Retry", "Claim", "Fail"]) {
    if (event === "Fail") {
      const retried = await text(machine.locator(".field b")) === "1";
      const target = retried ? "failed" : "retryable";
      await activate(machine.locator('[data-part="running -> ' + target + '"][role=button] text'));
      assert.deepEqual(await current(machine), [target]);
    } else await send(event);
    assert.deepEqual(await geometry(machine), box, "State machine moved at " + event);
  }
  assert(await button(machine.locator(".events"), "Retry").isDisabled());
  assert.match(await text(machine.locator(".notes div")), /only retry/);
  await activate(machine.locator(".history button").nth(4));
  await send("Save");
  assert.deepEqual(await current(machine), ["ready"]);
  await activate(machine.locator(".history button").nth(2));
  assert.equal(await text(machine.locator(".field b")), "0");
  await send("Retry");
  await send("Cancel");
  assert.deepEqual(await current(machine), ["canceled"]);
  assert.equal(await machine.locator(".history button").count(), 5, "A fork retained old events");
  await activate(button(machine, "Undo event"));
  assert.deepEqual(await current(machine), ["queued"]);
  await activate(button(machine, "Reset state"));
  assert.equal(await text(machine.locator(".field b")), "0");
  await activate(button(machine, "Play"));
  await activate(button(machine, "Pause"));
  await activate(button(machine, "Resume"));
  await machine.locator("[data-part=ready][data-current]").waitFor({ timeout: 10000 });
  assert.deepEqual(await geometry(machine), box);
}

async function publish(p) {
  const diagram = p.locator("figure#fig-map");
  assert(await diagram.evaluate(el => el.scrollWidth <= el.clientWidth), "The release diagram needs sideways scrolling");
  await activate(button(diagram, "Read"));
  for (let i = 0; i < 3; i++) await activate(button(diagram, "Next"));
  assert.match(await text(diagram), /still requests tiles/);
  await p.keyboard.press("Escape");
  const machine = slot(p, "state-machine");
  const event = name => button(machine.locator(".events"), name);
  for (const [a, b] of [["Pass", "Finish"], ["Finish", "Pass"]]) {
    await activate(event(a));
    assert.equal(await machine.locator("[data-current]").count(), 2);
    assert(await event("Commit").isDisabled());
    await activate(event(b));
    assert.equal(await machine.locator("[data-part=verified][data-current]").count(), 1);
    await activate(event("Lose race"));
    assert.equal(await text(machine.locator(".field b")), "r19");
    await activate(button(machine, "Undo event"));
    await activate(event("Commit"));
    assert.equal(await text(machine.locator(".field b")), "r18");
    await activate(button(machine, "Reset state"));
    assert.equal(await text(machine.locator(".field b")), "r17");
  }
  await activate(event("Abort"));
  assert.equal(await machine.locator(".events button:enabled").count(), 0);
}

async function storytelling(p) {
  const compare = slot(p, "before-after");
  await center(compare);
  for (const value of ["0", "100"]) {
    await compare.locator("input").fill(value);
    const [x, , width] = await geometry(compare);
    const [left, , handle] = await geometry(compare.locator(".divider span"));
    assert(left >= x && left + handle <= x + width, "Handle clipped");
  }
  const device = slot(p, "device-preview");
  await center(device);
  const picker = device.locator(".picker");
  const initial = await geometry(picker);
  await activate(button(device, "Phone"));
  await activate(button(device, "Save walk"));
  await activate(button(device, "Browser"));
  assert(await button(device, "Saved").isVisible());
  assert.deepEqual(await geometry(picker), initial, "Device picker moved");
}

const interactions = {
  data, explanations, publish, storytelling,
  async cookbook(p) {
    const input = p.getByLabel("Seconds since dispatch");
    await input.fill("4");
    assert.equal(await input.inputValue(), "4");
    await activate(button(p, "Increase Workers"));
  },
  async recovery(p) {
    assert.equal(await text(p.locator(".metrics b").nth(1)), "24");
    await activate(p.getByRole("tab", { name: "Full jitter" }));
    assert.equal(await text(p.locator(".metrics b").nth(2)), "60");
    await activate(button(p, "Reset simulation"));
    assert.equal(await text(p.locator(".metrics b").nth(1)), "24");
  },
  async tides(p) {
    const slider = p.getByLabel("Time of day");
    await slider.fill("180");
    assert.equal(await text(p.locator("output")), "11:00");
    assert.match(await p.locator("figure svg").first().getAttribute("aria-label"), /Water covers/);
  },
  async "undo-send"(p) {
    await activate(p.locator(".undo"));
    await activate(button(p, "Attach photo"));
    await activate(p.locator(".send"));
    await activate(p.locator(".undo"));
    await button(p, "Remove sky.webp").waitFor();
  },
  async "why-retries-collide"(p) {
    const clock = p.getByLabel("Time since recovery");
    await clock.fill("0");
    assert.equal(await clock.inputValue(), "0");
  },
};

async function check(browser, file, width, colorScheme, javaScriptEnabled) {
  const url = pathToFileURL(resolve(root, file.replace(/\.(md|svx)$/, ".html"))).href;
  const name = file.split("/").pop().split(".")[0];
  const p = await browser.newPage({
    viewport: { width, height: 844 }, colorScheme, javaScriptEnabled, offline: true,
    hasTouch: width < 600, isMobile: width < 600, reducedMotion: "reduce",
  });
  p.setDefaultTimeout(3500);
  const failures = [];
  p.on("pageerror", error => failures.push(error.message));
  p.on("request", req => {
    if (req.url() !== url && !/^(blob|data):/.test(req.url())) failures.push("External asset " + req.url());
  });
  try {
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    if (name === "night-swim") {
      // Both words are positioned against the poster, so the heading itself has zero height.
      const title = p.getByRole("heading", { level: 1, name: "Night Swim", exact: true });
      for (const word of ["Night", "Swim"]) {
        assert(await title.getByText(word, { exact: true }).isVisible(), `Missing or hidden poster title word "${word}"`);
      }
    } else {
      assert(await p.locator("h1").isVisible());
    }
    const layout = await p.evaluate(() => {
      const issues = [];
      const root = document.documentElement;
      if (root.scrollWidth > root.clientWidth + 1) issues.push("Page overflows by " + (root.scrollWidth - root.clientWidth));
      for (const img of document.images) if (!img.naturalWidth) issues.push("Broken image " + img.alt);
      for (const link of document.querySelectorAll('a[href^="#"]')) {
        if (link.hash && !document.getElementById(decodeURIComponent(link.hash.slice(1)))) issues.push("Missing " + link.hash);
      }
      for (const map of document.querySelectorAll('[data-slot="d2-diagram"]')) {
        if (map.scrollWidth > map.clientWidth + 1) issues.push("Diagram needs sideways scrolling");
        const marks = [...map.querySelectorAll("svg text")].map(el => el.getBoundingClientRect());
        for (const [i, a] of marks.entries()) {
          const frame = map.getBoundingClientRect();
          if (a.top < frame.top - 1 || a.bottom > frame.bottom + 1 || a.left < frame.left - 1 || a.right > frame.right + 1) issues.push("Clipped mark " + i);
          for (const b of marks.slice(i+1)) {
            if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) issues.push("Overlap at mark " + i);
          }
        }
      }
      return { width: innerWidth, issues };
    });
    assert.equal(layout.width, width);
    assert.deepEqual(layout.issues, []);
    if (javaScriptEnabled && width !== 520) await interactions[name]?.(p);
    assert.deepEqual(failures, []);
  } catch (error) {
    throw new Error([name, width, colorScheme, javaScriptEnabled ? "interactive" : "no JS"].join(" ") + "  " + error.message, { cause: error });
  } finally {
    await p.close();
  }
}

const browser = await chromium.launch({ executablePath });
const errors = [];
try {
  for (const file of sources) {
    const results = await Promise.allSettled([
      ...(/\/(?:explanations|publish)\.svx$/.test(file) ? [check(browser, file, 320, "dark", true)] : []),
      check(browser, file, 375, "dark", true),
      check(browser, file, 390, "light", true),
      check(browser, file, 520, "dark", true),
      check(browser, file, 1280, "light", true),
      check(browser, file, 375, "light", false),
      check(browser, file, 1280, "dark", false),
    ]);
    const failed = results.filter(r => r.status === "rejected");
    for (const result of failed) console.error(result.reason.message);
    errors.push(...failed);
    console.log(file, results.length - failed.length, "/", results.length);
  }
} finally {
  await browser.close();
}
if (errors.length) process.exitCode = 1;
