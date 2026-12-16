import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export async function checkProbe(browser, source, exercise) {
  const dir = mkdtempSync(join(tmpdir(), "folio-probe-"));
  const page = await browser.newPage({ offline: true, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  try {
    const build = fileURLToPath(new URL("../scripts/build.ts", import.meta.url));
    execFileSync("bun", [build, source, "--probe", dir], { stdio: "inherit" });
    await page.goto(pathToFileURL(join(dir, basename(source).replace(/\.svx$/i, ".probe.html"))).href);
    await page.waitForFunction(() => !!window.__folioProbe);
    const agent = {
      snapshot: () => page.evaluate(() => window.__folioProbe.snapshot()),
      act: (ref, action, ...args) => page.evaluate(step => window.__folioProbe.act(...step), [ref, action, args]),
    };
    const entries = await agent.snapshot();
    console.log("UI SDK found", entries.length, "components in", basename(source));
    await exercise?.(page, agent);
    const count = await page.evaluate(() => window.__folioProbe.check());
    if (count) console.log("Checked", count, "accessibility patterns");
    else console.log("No visible controls matched the automatic accessibility checks.");
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
    rmSync(dir, { recursive: true, force: true });
  }
}
