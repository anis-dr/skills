import assert from "node:assert/strict";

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
  await slide("Addition steps").fill("2");
  assert.equal(await results(add, "21"), 1);
  await slide("Addition steps").press("End");
  assert.equal(await results(add, "21"), 2);

  const clock = slide("Build time");
  await clock.fill("63");
  assert.equal(await results(build, "Binary ready"), 0);
  await clock.press("ArrowRight");
  assert.equal(await results(build, "Binary ready"), 1);
  await clock.press("End");
  assert.equal(await results(build, "Binary ready"), 2);
  assert.equal(await results(build, "1m 04s"), 1);

  await slide("Heap sample").fill("15");
  assert.equal(await results(heap, "7 pending"), 1);
  await slide("Heap sample").press("ArrowRight");
  assert.equal(await results(heap, "8 blocks"), 2);
  assert.equal(await results(heap, "16 ms"), 1);
  await slide("Tasks requested").fill("9");
  assert.equal(await results(tasks, "1 blocked"), 1);
  assert.equal(await results(tasks, "18 KiB"), 1);
  await slide("Tasks requested").press("End");
  assert.equal(await results(tasks, "56 blocked"), 1);

  const steps = slide("Increment steps");
  await tap(race.getByRole("button", { name: "Replay" }));
  await tap(race.getByRole("button", { name: "Pause" }));
  await steps.fill("2");
  assert.equal(await results(race, "Read 20"), 2);
  assert.equal(await results(race, "E0499"), 1);
  await steps.press("End");
  assert.match(await race.innerText(), /Age 21/);
  await tap(race.getByRole("radio", { name: "Mutex" }));
  assert.match(await race.innerText(), /Age 22/);
  await steps.fill("4");
  assert.equal(await results(race, "Read 21"), 1);
  assert.deepEqual(await heights(), initial, "Changing a result moved the next figure");
}

export async function checkAutoplay(p) {
  const first = p.getByRole("group", { name: "Adding one to an integer field" });
  const second = p.getByRole("group", { name: "Cold builds on Laravel Cloud" });
  await first.getByRole("button", { name: "Pause" }).waitFor();
  await first.getByText("1 / 2", { exact: true }).waitFor();
  await second.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await second.getByRole("button", { name: "Pause" }).waitFor();
  await first.getByRole("button", { name: "Play" }).waitFor();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await second.getByRole("button", { name: "Play" }).waitFor();
}
