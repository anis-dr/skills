import assert from "node:assert/strict";

// Check the rendered coordinates, including the SVG's scale and the CSS transforms.
async function checkWires(frame) {
  const errors = await frame.locator(".board").evaluateAll(boards => boards.flatMap(board => {
    const wires = board.querySelectorAll("svg path:not([stroke-dashoffset])");
    const blocks = [...board.querySelectorAll(".etched")];
    const gap = (path, end, x, y) => {
      const point = path.getPointAtLength(end ? path.getTotalLength() : 0).matrixTransform(path.getScreenCTM());
      return Math.hypot(point.x - x, point.y - y);
    };
    const offsets = blocks.flatMap((block, i) => {
      const { left, right, top, height } = block.getBoundingClientRect();
      const middle = top + height / 2;
      return [gap(wires[i], true, left, middle), gap(wires[i + 1], false, right, middle)];
    });
    const counter = board.querySelector(".counter").getBoundingClientRect();
    return [...offsets, gap(wires[blocks.length], true, counter.left + counter.width / 2, counter.top)];
  }));
  assert.equal(errors.length, 14, "Expected both edges of six instructions and two counters");
  assert(Math.max(...errors) < 1, "CPU wire misses its midpoint by " + Math.max(...errors) + "px");
}

export async function probe(p, agent) {
  assert((await agent.snapshot()).some(item => item.label === "Write policy"));
  await p.getByRole("radio", { name: "No lock" }).press("ArrowRight");
  assert(await p.getByText("Both saved", { exact: true }).isVisible());
}

export default async function runtime(p) {
  const slide = name => p.getByRole("slider", { name, exact: true });
  const group = name => p.getByRole("group", { name, exact: true });
  const tap = el => p.viewportSize().width < 600 ? el.tap() : el.click();
  const results = (frame, value) => frame.getByText(value, { exact: true }).count();
  const add = group("Adding one to an integer field");
  const build = group("Cold builds on Laravel Cloud");
  const heap = group("Simulated heap occupancy and request latency");
  const tasks = group("Stack space for 64 tasks");
  const race = group("Concurrent increments");

  assert.equal(await p.getByRole("button", { name: "Replay" }).count(), 5, "Reduced motion should open on the five results");
  const heights = () => p.locator('[data-slot="frame"]').evaluateAll(nodes => nodes.map(el => el.offsetHeight));
  const initial = await heights();
  const cycles = slide("Addition cycles");
  await cycles.fill("6");
  assert.equal(await results(add, "1 op"), 1);
  assert.equal(await results(add, "6 ops"), 1);
  await cycles.press("End");
  assert.equal(await results(add, "3 ops"), 1);
  assert.equal(await results(add, "18 ops"), 1);

  // Seek twice inside a single event and back. The mechanism must move even
  // while the committed value stays the same.
  async function travel(clock, movingPart, start, end, attribute = "style") {
    const at = async position => {
      await clock.fill(position);
      return movingPart.first().getAttribute(attribute);
    };
    const from = await at(start);
    assert.notEqual(await at(end), from);
    assert.equal(await at(start), from);
  }
  await travel(cycles, add.locator("[stroke-dashoffset]"), "0.1", "0.3", "stroke-dashoffset");
  await checkWires(add);

  const clock = slide("Build time");
  await clock.fill("0");
  assert.equal(await results(build, "App code"), 0);
  await travel(clock, build.locator(".head"), "49.1", "49.8");
  await clock.fill("63");
  assert.equal(await results(build, "Binary ready"), 0);
  await clock.press("ArrowRight");
  assert.equal(await results(build, "Binary ready"), 1);
  await clock.press("End");
  assert.equal(await results(build, "Binary ready"), 2);
  assert.equal(await results(build, "1m 04s"), 1);

  await travel(slide("Heap sample"), heap.locator("svg g"), "14.2", "14.7", "transform");
  await slide("Heap sample").fill("15");
  assert.equal(await results(heap, "GC sweep"), 1);
  await slide("Heap sample").press("ArrowRight");
  assert.equal(await results(heap, "8 blocks"), 2);
  assert.equal(await results(heap, "16 ms"), 1);
  const arrivals = slide("Task arrivals");
  await travel(arrivals, tasks.locator(".bus i"), "1.1", "1.4");
  await arrivals.fill("8.13");
  assert.equal(await results(tasks, "1 blocked"), 1);
  assert.equal(await results(tasks, "18 KiB"), 1);
  await arrivals.press("End");
  assert.equal(await results(tasks, "56 blocked"), 1);

  const steps = slide("Increment steps");
  await tap(race.getByRole("button", { name: "Replay" }));
  await tap(race.getByRole("button", { name: "Pause" }));
  await travel(steps, race.locator(".packet"), "0.25", "0.75");
  await steps.fill("2");
  assert.equal(await results(race, "Read 20"), 2);
  assert.equal(await results(race, "E0499"), 1);
  await steps.press("End");
  assert.match(await race.innerText(), /Age\s+21/);
  await tap(race.getByRole("radio", { name: "Mutex" }));
  assert.match(await race.innerText(), /Age\s+22/);
  await steps.fill("4");
  assert.equal(await results(race, "Read 21"), 1);
  assert.deepEqual(await heights(), initial, "Changing a result moved the next figure");
}

export async function checkAutoplay(p) {
  const first = p.getByRole("group", { name: "Adding one to an integer field" });
  const second = p.getByRole("group", { name: "Cold builds on Laravel Cloud" });
  await first.getByRole("button", { name: "Pause" }).waitFor();
  const center = frame => frame.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const button = (frame, name) => frame.getByRole("button", { name, exact: true });
  await first.getByText("1 op", { exact: true }).waitFor();
  await checkWires(first);
  await center(second);
  await button(second, "Pause").waitFor();
  await button(first, "Play").waitFor();
  await center(first);
  await button(first, "Pause").waitFor();
  await button(first, "Pause").click();
  const time = await first.getByRole("slider").inputValue();
  await center(second);
  await button(second, "Pause").waitFor();
  const clock = await second.getByRole("slider").elementHandle();
  await p.waitForFunction(el => el.valueAsNumber === 181, clock, { timeout: 13000 });
  await p.waitForFunction(el => el.valueAsNumber < 30, clock, { timeout: 4000 });
  await center(first);
  await button(second, "Play").waitFor();
  assert.equal(await first.getByRole("slider").inputValue(), time);
  assert(await button(first, "Play").isVisible());
  await center(second);
  await button(second, "Pause").waitFor();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await button(second, "Play").waitFor();
}
