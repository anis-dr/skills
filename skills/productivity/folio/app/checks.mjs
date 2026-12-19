// Run from the skill folder with node app/checks.mjs [--rebuild] [--math].
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { basename, resolve } from "node:path";
import studio, { probe as probeStudio } from "../assets/cookbook/studio.check.mjs";
import traces, { probe as probeTrace } from "../assets/cookbook/traces.check.mjs";
import runtime, { checkAutoplay, probe as probeRuntime } from "../assets/showcase/runtime.check.mjs";
import { checkControls } from "./tests/controls.mjs";
import { checkReviewNotes } from "./tests/review-notes.mjs";
import { checkProbe } from "./probe.mjs";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../", import.meta.url));
const documentMode = process.argv[2] === "--document";
const custom = documentMode && process.argv[4] ? await import(pathToFileURL(resolve(process.argv[4])).href) : undefined;
if (documentMode && process.argv[4]) assert.equal(typeof custom.default, "function", "Export a default async function from the checks file");
const mathOnly = !documentMode && process.argv.includes("--math");
const rebuild = !documentMode && process.argv.includes("--rebuild");
const mathExample = file => /\/(?:math\.svx|first-six\.md)$/.test(file);
const sources = documentMode ? [resolve(process.argv[3])] : ["cookbook", "showcase"].flatMap(dir =>
  readdirSync(resolve(root, "assets", dir)).filter(name => /\.(svx|md)$/.test(name)).map(name => "assets/" + dir + "/" + name)
).filter(file => !mathOnly || mathExample(file));
if (rebuild) {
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

async function checkMath(browser) {
  const dir = mkdtempSync(resolve(tmpdir(), "folio-math-"));
  const build = (file, source) => {
    writeFileSync(resolve(dir, file), source);
    execFileSync("bun", ["scripts/build.ts", resolve(dir, file)], { cwd: root, stdio: "pipe" });
  };
  const p = await browser.newPage({ viewport: { width: 375, height: 810 }, offline: true });
  try {
    build("notation.md", [
      "# A test of $x^2$", "",
      "Pay $5 or $10. Write \\$x\\$ or `$x$`.", "",
      "For $x_{n+1} < x_n$, use $\\sqrt{1+x_n}$.",
      "$$", "\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}", "$$", "",
      "For \\(\\theta\\) in radians,",
      "\\[", "\\sin^2\\theta + \\cos^2\\theta = 1", "\\]", "",
      "```math", "\\int_0^1 x^2\\,dx=\\frac{1}{3}", "```", "",
      "$$" + "1+".repeat(50) + "1$$", "",
      "```text", "$$literal$$", "```",
    ].join("\n"));
    await p.goto(pathToFileURL(resolve(dir, "notation.html")).href);
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.title(), "A test of x^2");
    assert.equal(await text(p.locator("main p").first()), "Pay $5 or $10. Write $x$ or $x$.");
    assert.match(await text(p.locator("pre code")), /\$\$literal\$\$$/);
    assert.equal(await p.locator(".katex math").count(), 8);
    assert.equal(await p.locator(".katex-display").count(), 4);
    assert(await p.locator(".katex-display").last().evaluate(el => el.scrollWidth > el.clientWidth
      && getComputedStyle(el).overflowX === "auto" && document.documentElement.scrollWidth === innerWidth));
    assert.throws(() => build("bad.md", "# Invalid\n\n$\\missingcommand{x}$"),
      error => /bad\.md:3: .*Undefined control sequence/.test(error.stderr));
    assert.throws(() => build("bad.md", "# Invalid\n\n$$\nx"),
      error => /bad\.md:3: unclosed display equation/.test(error.stderr));

    build("gap.svx", `<script>
  import { FunctionPlot } from "$ui/function-plot";
  const curves = [{ label: "Reciprocal", fn: x => 1 / x, breaks: [0] }];
</script>

# A gap

<FunctionPlot label="Reciprocal" domain={[-1, 1]} range={[-10, 10]} {curves}/>

<FunctionPlot label="Waves" domain={[-Math.PI, Math.PI]} range={[-1, 1]}
  curves={[{label: "sin(x)", fn: Math.sin}, {label: "cos(x)", fn: Math.cos}]}/>`);
    await p.goto(pathToFileURL(resolve(dir, "gap.html")).href);
    const plot = p.getByRole("group", { name: "Reciprocal" });
    const path = await plot.locator(".curve").getAttribute("d");
    assert.equal(path.match(/M/g).length, 2);
    assert.doesNotMatch(path, /NaN|Infinity/);
    assert.match(await text(plot), /undefined/);
    assert.equal(await plot.locator(".dot").count(), 0);
    await plot.locator("input").press("End");
    assert.equal(await plot.locator(".dot").count(), 1);
    const waves = p.getByRole("group", { name: "Waves" });
    const slider = waves.getByRole("slider");
    await center(waves);
    const start = await geometry(slider);
    for (const key of ["Home", "ArrowRight", "End"]) {
      await slider.press(key);
      assert.deepEqual(await geometry(slider), start, "Long numbers moved the slider");
    }
    assert(await waves.locator(".ticks").evaluate(el => {
      const ticks = [...el.children].filter(t => getComputedStyle(t).visibility === "visible");
      const rects = ticks.map(t => {
        const range = document.createRange();
        range.selectNodeContents(t);
        return range.getBoundingClientRect();
      });
      return rects.length >= 3 && rects.every((r, i) => !i || r.left > rects[i-1].right);
    }), "Horizontal tick labels overlap");
    assert(!await p.evaluate(() => [...document.fonts].some(font => font.family.startsWith("KaTeX"))));
  } finally {
    await p.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

// Use the same nodes in a fence and an imported diagram. The Worker dimensions
// from export-path.d2 leave too little room when an icon is added.
async function checkIconLayout(browser) {
  const dir = mkdtempSync(resolve(tmpdir(), "folio-icons-"));
  const diagram = String.raw`direction: down
hosting: "Vercel" {class: provider; icon: tech:vercel; icon.near: center-left; label.near: center-right}
queue: "Inbox" {class: part; width: 156; height: 54; icon: aws:sqs}
worker: "Worker\nEncode 96 ms" {class: part; width: 156; height: 76; icon: lucide:server; icon.near: center-left; label.near: center-right}
bucket: "Originals" {shape: image; icon: aws:s3-bucket; width: 60; height: 60; label.near: outside-bottom-center}
small: "Index" {class: part; icon: lucide:search; label.near: center-center; style.font-size: 16}
archive: "Archive" {icon: lucide:archive; icon.near: top-center; label.near: bottom-center; height: 140; style.font-size: 20}
stack: "Queue" {icon: aws:sqs; icon.near: bottom-center; label.near: top-center; width: 156; height: 140; style.font-size: 20}
batch: "Batch\n12 jobs" {icon: aws:sqs; icon.near: bottom-center; label.near: top-center; height: 64; style.font-size: 20}
input: "Source\nfiles" {shape: image; icon: lucide:files; width: 60; height: 60; label.near: outside-top-center}
input -> hosting -> queue -> worker -> small -> archive -> stack -> batch -> bucket`;
  try {
    writeFileSync(resolve(dir, "jobs.d2"), diagram);
    writeFileSync(resolve(dir, "jobs.svx"), `<script>
  import diagram from "./jobs.d2";
  import { D2Diagram } from "$ui/d2-diagram";
  let done = $state(false);
</script>

# Jobs

\`\`\`d2
${diagram}
\`\`\`

<D2Diagram {diagram} label="Jobs" selectable={{worker: "Finish job"}} onselect={() => done = true}
  values={{ worker: done ? "Done" : "Encode 96 ms", batch: done ? "0 jobs" : "12 jobs" }} />`);
    execFileSync("bun", ["scripts/build.ts", resolve(dir, "jobs.svx")], { cwd: root });
    for (const width of [375, 390, 520, 1280]) {
      const p = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: width < 600,
        colorScheme: width === 375 || width === 520 ? "dark" : "light", offline: true });
      try {
        await p.goto(pathToFileURL(resolve(dir, "jobs.html")).href);
        await p.evaluate(() => document.fonts.ready);
        const figures = p.locator("figure.diagram");
        assert.equal(await figures.count(), 2);
        async function checkNodes(figure) {
          const boxes = await figure.locator("g.part, g.provider").evaluateAll(groups => groups.map(group => {
            const rect = group.querySelector("rect");
            const box = rect.getBoundingClientRect();
            const scale = box.width / rect.getBBox().width;
            const icon = [...group.querySelectorAll("image")].find(i => getComputedStyle(i).display !== "none").getBoundingClientRect();
            const text = group.querySelector("text");
            const label = text.getBoundingClientRect();
            const font = parseFloat(getComputedStyle(text).fontSize);
            return { font, size: icon.width / scale, gap: (label.left - icon.right) / scale, height: rect.getBBox().height,
              left: (icon.left - box.left) / scale, right: (box.right - label.right) / scale };
          }));
          assert.equal(boxes.length, 4);
          for (const { font, size, gap, left, right } of boxes) {
            assert(Math.abs(size - font * 1.2) < 0.6, "Icon size " + size);
            assert(Math.abs(gap - font / 2) < 2, "Icon and label gap " + gap);
            assert(left > 10 && Math.abs(left - right) < 1, "Unbalanced margins " + [left, right]);
          }
          assert.equal(boxes[0].height, 71);
          assert.equal(boxes[1].height, 54);
          const stacks = [
            ["Archive", false, false], ["Queue", true, false], ["Batch", true, false],
            ["Source", true, true], ["Originals", false, true],
          ];
          for (const [name, above, standalone] of stacks) {
            const { gap, paddingX, paddingY, size } = await figure.getByText(name, { exact: true }).evaluate((el, above) => {
              const text = el.closest("text");
              const label = text.getBoundingClientRect();
              const image = text.parentElement.querySelector("image");
              const icon = image.getBoundingClientRect();
              const scale = icon.width / image.getBBox().width;
              const box = text.parentElement.querySelector("rect")?.getBoundingClientRect();
              return {
                size: image.getBBox().width,
                gap: (above ? icon.top - label.bottom : label.top - icon.bottom) / scale,
                paddingX: box && (box.width - Math.max(icon.width, label.width)) / scale / 2,
                paddingY: box && [Math.min(icon.top, label.top) - box.top, box.bottom - Math.max(icon.bottom, label.bottom)].map(n => n / scale),
              };
            }, above);
            assert.equal(size, standalone ? 60 : 32);
            assert(Math.abs(gap - (standalone ? 2 : 8)) < 1.5, name + " caption gap " + gap);
            if (!standalone) {
              // A shorter live value keeps the space reserved for the original line.
              if (name === "Batch") assert(paddingX > 10, "Batch label clipped");
              else assert(Math.abs(paddingX - 17) < 3, name + " horizontal padding " + paddingX);
              assert(paddingY.every(pad => Math.abs(pad - 12) < 2), name + " vertical padding " + paddingY);
            }
          }
        }
        for (const figure of await figures.all()) await checkNodes(figure);
        const worker = button(p, "Finish job");
        const before = await geometry(worker.locator("rect"));
        await activate(worker.locator("image"));
        assert.equal(await worker.locator("[data-value]").textContent(), "Done");
        await checkNodes(slot(p, "d2-diagram"));
        assert.deepEqual((await geometry(worker.locator("rect"))).slice(2, 4), before.slice(2, 4));
      } finally {
        await p.close();
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function data(p) {
  const chart = slot(p, "line-chart");
  const inspect = chart.getByRole("slider");
  const reading = () => inspect.getAttribute("aria-valuetext");
  assert.equal(await reading(), "08:30, Wed 124, Tue 86");
  await inspect.press("Home");
  assert.equal(await reading(), "06:00, Wed 28, Tue 26");
  await activate(chart.getByRole("button", { name: /38 more riders/ }));
  await activate(chart.getByRole("button", { name: /Tue 86/ }));
  assert.equal(await reading(), "08:30, Wed 124");
  await activate(chart.getByRole("radio", { name: "Rush" }));
  await inspect.press("End");
  assert.equal(await reading(), "09:30, Wed 52");
  assert.equal(await text(chart.locator(".reference-key")), "80 seats");
  const heat = slot(p, "heatmap");
  const breakdown = () => p.locator(".boarding b").allTextContents();
  assert.equal(await text(heat.locator(".col.lit")), "8:30");
  assert.deepEqual(await breakdown(), ["0", "124", "80", "44"]);
  await activate(button(heat, "Wed, 9:00 · 74 riders"));
  assert.equal(await text(heat.locator(".col.lit")), "9:00");
  assert.deepEqual(await breakdown(), ["44", "74", "80", "38"]);
  const histogram = slot(p, "distribution");
  await activate(button(histogram, "p50"));
  assert(await histogram.getByText("45 riders", { exact: true }).isVisible());
  await activate(histogram.getByRole("button", { name: /124 riders/ }));
  assert.match(await text(histogram), /124 riders · 1 of 84 samples/);

  const scenario = slot(p, "scenario-calculator");
  const metrics = () => scenario.locator(".metric strong.value").allTextContents();
  assert.deepEqual(await metrics(), ["34", "26"]);
  await activate(button(scenario, "Increase Seats"));
  assert.deepEqual(await metrics(), ["29", "18.5"]);
  assert.equal(await scenario.locator('input').first().inputValue(), "95");
  await activate(button(scenario, "Reset"));
  assert.equal(await scenario.locator('input').first().inputValue(), "90");
  assert.deepEqual(await metrics(), ["34", "26"]);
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

  if (p.viewportSize().width === 390) {
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await activate(button(diagram, "Replay"));
    const overlay = diagram.locator('[data-part="api -> file"] [data-trace]');
    await p.waitForFunction(el => parseFloat(el.style.getPropertyValue("--travel")) > .1, await diagram.elementHandle());
    await activate(button(diagram, "Pause"));
    const stroke = () => overlay.evaluate(path => {
      if (path.getAttribute("d") !== path.previousElementSibling.getAttribute("d")) throw Error("Trace left the connector");
      return getComputedStyle(path).strokeDashoffset;
    });
    const paused = await stroke();
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.equal(await stroke(), paused);
    assert.deepEqual(await current(diagram), ["api"]);
    await activate(button(diagram, "Trace"));
    await button(diagram, "Replay").waitFor();
    assert.equal(await overlay.count(), 0);
    assert.deepEqual(await current(diagram), ["file"]);
    await p.emulateMedia({ reducedMotion: "reduce" });
  }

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

async function checkStackedGallery(p) {
  const rows = await slot(p, "carousel-item").evaluateAll(items =>
    items.map(item => Math.round(item.getBoundingClientRect().top)));
  assert.equal(rows.length, 3);
  assert(rows[0] < rows[1] && rows[1] < rows[2], "Gallery slides should stack in reading order");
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
  const gallery = slot(p, "media-gallery");
  await center(gallery);
  await activate(button(gallery, "Next image"));
  assert.equal(await text(gallery.locator(".caption").first()), "Sea stacks from the ridge");
  await activate(button(gallery, "Enlarge image"));
  const dialog = gallery.getByRole("dialog");
  await activate(button(dialog, "Zoom in"));
  await dialog.press("ArrowRight");
  assert.equal(await text(dialog.locator(".caption")), "Seal Cove lighthouse");
  await dialog.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert(await button(gallery, "Enlarge image").evaluate(el => el === document.activeElement));
  const device = slot(p, "device-preview");
  await center(device);
  const picker = device.locator(".picker");
  const initial = await geometry(picker);
  await activate(button(device, "Phone"));
  await activate(button(device, "Save walk"));
  await activate(button(device, "Browser"));
  assert(await button(device, "Saved").isVisible());
  assert.deepEqual(await geometry(picker), initial, "Device picker moved");

  // Switching to print stacks the gallery above the picker and changes the scroll anchor.
  await p.emulateMedia({ media: "print" });
  await checkStackedGallery(p);
  await p.emulateMedia({ media: "screen" });
}

const interactions = {
  data, explanations, publish, runtime, storytelling, studio, traces,
  async icons(p) {
    const sets = p.getByRole("combobox", { name: "Icon set" });
    for (const name of ["Lucide", "All sets"]) {
      await activate(sets);
      await activate(p.getByRole("option", { name, exact: true }));
      assert.equal(await text(sets), name);
    }
  },
  async "night-swim"(p) {
    const mix = p.getByRole("slider", { name: "Underwater mix" });
    await mix.press("ArrowRight");
    assert.equal(await mix.getAttribute("aria-valuetext"), "31% underwater, 69% poolside");
  },
  async math(p) {
    const plot = slot(p, "function-plot");
    const slider = plot.getByRole("slider");
    const result = () => slot(p, "equation").locator("annotation").textContent();
    const line = () => plot.locator(".curve").last().getAttribute("d");
    const secant = await line();
    assert.match(await result(), / = 5\.00$/);
    await center(plot);
    const initial = await geometry(slider);
    await activate(plot.locator(".field"));
    assert.equal(await result(), "f'(2) = \\lim_{x\\to 2}(x+2) = 4");
    assert.notEqual(await line(), secant);
    await slider.press("ArrowLeft");
    assert.match(await result(), / = 3\.99$/);
    await slider.press("ArrowRight");
    await slider.press("ArrowRight");
    assert.match(await result(), / = 4\.01$/);
    await slider.press("Home");
    assert.match(await result(), / = 2\.00$/);
    await slider.press("End");
    assert.match(await result(), / = 6\.00$/);
    await slider.fill("300");
    assert.equal(await line(), secant);
    assert.deepEqual(await geometry(slider), initial, "The plot moved while inspecting it");
  },
  async send(p) {
    const frame = p.locator('[data-send="timeline"]');
    const slider = frame.getByRole("slider", { name: "Message delivery" });
    const height = (await geometry(frame))[3];
    assert.equal(await slider.inputValue(), "6", "Reduced motion should open on the receipt");
    for (const [time, status, endpoints] of [[.65, "Sending", 1], [1.95, "Sending", 2], [3.3, "Sent", 2],
      [4.5, "Sent", 3], [5.5, "Sent", 3], [6, "Delivered", 3], [0, "Sending", 1]]) {
      await slider.fill(String(time));
      assert.equal(await frame.locator(".receipt").getAttribute("aria-label"), status);
      assert.equal(await frame.locator(".send-note [aria-hidden=false]").count(), 1);
      assert.equal(await frame.locator(".network g.lit").count(), endpoints);
      assert.equal(await frame.locator(".packet").count(), time === 6 ? 0 : 1);
      assert.equal((await geometry(frame))[3], height, "Chat moved during delivery");
    }
  },
  async systems(p) {
    for (const policy of ["blind", "checked"]) {
      const live = p.locator('[data-booking=' + policy + '] .live');
      const clock = live.getByRole("slider");
      const height = (await geometry(live))[3];
      const checked = policy === "checked";
      for (const [time, owner, issued] of [[1, "Free", 0], [1.25, "Nia", 0], [2.5, "Nia", 1],
        [3.25, checked ? "Nia" : "Sol", 1], [4.5, checked ? "Nia" : "Sol", checked ? 1 : 2], [0, "Free", 0]]) {
        await clock.fill(String(time));
        assert.equal(await text(live.locator(".owner strong")), owner);
        assert.equal(await live.locator(".issued").count(), issued);
        assert.equal(await live.locator(".taken").count(), checked && time === 4.5 ? 1 : 0);
        assert.equal((await geometry(live))[3], height, "Booking controls moved");
      }
    }
  },
  async cookbook(p) {
    const search = p.getByRole("group", { name: "Binary search" });
    const height = (await geometry(search))[3];
    for (const [probe, left] of [[32, 5], [58, 2], [42, 1], [32, 5]]) {
      await activate(search.getByRole("button", { name: "Try " + probe }));
      assert.equal(await text(search.locator(".probe")), String(probe));
      assert.equal(await search.locator(".array span:not(.out)").count(), left);
      assert(await search.locator(".array").evaluate(el => {
        const bracket = el.querySelector(".bracket").getBoundingClientRect();
        const cells = [...el.querySelectorAll("span")].filter(cell => !cell.classList.contains("out"));
        const start = cells[0].getBoundingClientRect(), end = cells.at(-1).getBoundingClientRect();
        return Math.abs(bracket.left - start.left) <= 4 && Math.abs(bracket.right - end.right) <= 4;
      }), "Bracket missed the remaining search interval");
      assert.equal((await geometry(search))[3], height);
    }
    const tools = p.getByRole("toolbar", { name: "Poster tools" });
    const ink = name => tools.getByRole("radio", { name });
    await ink("Cobalt").press("ArrowRight");
    assert(await ink("Pine").evaluate(el => el === document.activeElement));
    assert(await ink("Cobalt").isChecked());
    await ink("Pine").press("Space");
    assert(await ink("Pine").isChecked());
    const input = p.getByLabel("Seconds since dispatch");
    await input.fill("4");
    const batch = slot(p, "compare");
    assert.match(await text(batch), /Printed\s+1 \/ 5/);
    assert.match(await text(batch), /Printed\s+3 \/ 5/);
    await input.press("End");
    assert.equal(await batch.getByText("5 / 5", { exact: true }).count(), 2);
    const queue = slot(p, "bar-chart");
    assert.match(await text(queue), /5 over limit/);
    await activate(button(p, "Increase Workers"));
    const events = slot(p, "timeline");
    await activate(events.getByRole("button", { name: /Export requested/ }));
    assert(await p.getByText("The editor queued a PDF export with the selected inks.").isVisible());
    await events.getByRole("listitem").first().press("ArrowDown");
    assert.equal(await events.getByRole("button", { name: /Job accepted/ }).getAttribute("aria-pressed"), "true");
  },
  async recovery(p) {
    const sim = p.locator(".simulation");
    const readout = sim.locator(".readout");
    const time = sim.getByRole("slider", { name: "Time in seconds" });
    assert.match(await text(readout), /First online retry at 3s\s*2 waiting/);
    assert.equal(await sim.locator(".rule").evaluate(el => el.style.left), "12.5%");
    await time.fill("2.5");
    assert.match(await text(readout), /0 served · 0 rejected/);
    await time.fill("3.1");
    assert.match(await text(readout), /6 served · 14 rejected/);
    await time.fill("16");
    assert.equal(await text(p.locator(".metrics b").nth(1)), "24");
    await activate(p.getByRole("tab", { name: "Full jitter" }));
    assert.equal(await text(p.locator(".metrics b").nth(2)), "60");
    const settings = p.locator("summary").filter({ hasText: "Settings" });
    await activate(settings);
    await p.getByRole("slider", { name: "Clients" }).press("ArrowRight");
    assert.match(await text(settings), /22 clients/);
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
  const url = pathToFileURL(resolve(root, file.replace(/\.(md|svx)$/i, ".html"))).href;
  const name = basename(file).replace(/\.(md|svx)$/i, "");
  const autoplay = !documentMode && name === "runtime" && width === 520;
  const p = await browser.newPage({
    viewport: { width, height: 844 }, colorScheme, javaScriptEnabled, offline: true,
    hasTouch: width < 600, isMobile: width < 600, reducedMotion: autoplay ? "no-preference" : "reduce",
  });
  p.setDefaultTimeout(3500);
  const failures = [];
  p.on("pageerror", error => failures.push(error.message));
  p.on("request", req => {
    if (req.url() !== url && !/^(blob|data):/.test(req.url())) failures.push("External asset " + req.url());
  });
  try {
    // Large offline pages load in parallel on CI. Keep the shorter timeout for interactions.
    await p.goto(url, { timeout: 15000 });
    await p.evaluate(() => document.fonts.ready);
    if (!documentMode && !javaScriptEnabled && name === "storytelling") await checkStackedGallery(p);
    if (!documentMode && mathExample(file)) {
      assert(await p.locator(".katex math").count() >= 5);
      assert(await p.evaluate(() => [...document.fonts].some(face => face.family === "KaTeX_Main" && face.status === "loaded")));
      assert(await p.locator(".katex-display").evaluateAll(items => items.every(el => el.scrollWidth <= el.clientWidth + 1)));
    }
    assert.equal(await p.evaluate(() => "__folioProbe" in window), false, "Test bridge in a reader page");
    if (documentMode) {
      assert(await p.locator("main").isVisible(), "Empty document");
    } else if (name === "night-swim") {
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
    if (autoplay) await checkAutoplay(p);
    else if (javaScriptEnabled && (documentMode || width !== 520)) {
      const exercise = documentMode ? custom?.default : interactions[name];
      await exercise?.(p);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Page overflows after interaction");
    }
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
  if (rebuild) {
    if (!mathOnly) await checkIconLayout(browser);
    await checkMath(browser);
  }
  if (!mathOnly) {
    if (documentMode) {
      if (/\.svx$/i.test(sources[0])) await checkProbe(browser, sources[0], custom?.probe);
    } else {
      await checkProbe(browser, resolve(root, "app/tests/controls.svx"), checkControls);
      await checkProbe(browser, resolve(root, "app/tests/review-notes.svx"), checkReviewNotes);
      await checkProbe(browser, resolve(root, "assets/showcase/runtime.svx"), probeRuntime);
      await checkProbe(browser, resolve(root, "assets/cookbook/traces.svx"), probeTrace);
      await checkProbe(browser, resolve(root, "assets/cookbook/studio.svx"), probeStudio);
      // Embedded radio buttons use toolbar navigation. Closed settings hide their sliders.
      await checkProbe(browser, resolve(root, "assets/cookbook/cookbook.svx"));
      await checkProbe(browser, resolve(root, "assets/showcase/recovery.svx"));
    }
  }
  for (const file of sources) {
    const results = await Promise.allSettled(documentMode
      ? [375, 390, 520, 1280].flatMap(width => ["light", "dark"].map(theme => check(browser, file, width, theme, true)))
      : [
        ...(/\/(?:explanations|publish|runtime|cookbook|data|recovery|send|systems|traces)\.svx$/.test(file) ? [check(browser, file, 320, "dark", true)] : []),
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
