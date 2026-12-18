import { expect, test } from "bun:test";
import { main } from "./cli.ts";
import {
  GhGitHubReader,
  parseStack,
  WatcherQueryError,
  parseFastCheck,
  mapRollupNode,
} from "./github.ts";
import {
  classifyPr,
  readSnapshot,
  selectTierMajorStackDecision,
} from "./policy.ts";
import { renderStatusTable } from "./render.ts";
import type * as T from "./types.ts";
import { parsePrNumber } from "./types.ts";

const seed = { owner: "example", repo: "app", number: parsePrNumber(8) };
const stack = (numbers: number[]) => ({
  number: 3,
  base: { ref: "release" },
  pull_requests: numbers.map((number) => ({ number })),
});

test("use registered order even when PR numbers are out of order", () => {
  const rows = parseStack(seed, [stack([12, 8, 10])]);
  expect(rows.map((row): number => row.number)).toEqual([12, 8, 10]);
  expect(parseStack(seed, [])).toEqual([seed]);
});

test("ambiguous or invalid stack data cannot become a single-PR watch", () => {
  for (const result of [
    null,
    [{}],
    [stack([])],
    [stack([12, 10])],
    [stack([8, 8])],
    [stack([8, 0])],
    [stack([8, 10]), stack([8, 12])],
  ]) {
    expect(() => parseStack(seed, result)).toThrow(WatcherQueryError);
  }
});

class Reader extends GhGitHubReader {
  facts: Partial<T.PullRequestFacts> = {};
  pending = false;
  check?: T.Check;
  rollups: T.CommitRollup[] = [{ oid: "abc", state: "SUCCESS" }];
  lookups = 0;
  override async stack(context: T.PrContext) {
    this.lookups++;
    return parseStack(context, [stack([12, 8, 10])]);
  }
  override async pullRequest(
    context: T.PrContext
  ): Promise<T.PullRequestFacts> {
    return {
      context,
      state: "OPEN",
      isDraft: false,
      mergedAt: null,
      headRefOid: "abc",
      headRefName: "feature",
      baseRefName: "main",
      reviewDecision: null,
      mergeable: "MERGEABLE",
      mergeStateStatus: "CLEAN",
      ...this.facts,
    };
  }
  override async reviewThreadPage() {
    return { threads: [], endCursor: null };
  }
  override async checksFastPath(): Promise<T.ChecksFastPath> {
    return {
      kind: "checks",
      checks: [
        this.check ?? {
          name: "tests",
          description: "",
          workflow: "",
          link: "",
          kind: this.pending ? "pending" : "passed",
          reportedState: this.pending ? "PENDING" : "SUCCESS",
        },
      ],
    };
  }
  override async commitRollups(): Promise<T.CommitRollup[]> {
    return this.rollups;
  }
}

test("only implicit stack watches consult membership, explicit queues stay frozen", async () => {
  const reader = new Reader();
  async function status(...args: string[]) {
    let output = "";
    const code = await main(
      ["--owner", "example", "--repo", "app", "--status-only", ...args],
      {
        reader,
        clock: { now: () => 0, observedAt: () => "", sleep: async () => {} },
        stdout: (value) => {
          output += value;
        },
        stderr: () => {},
      }
    );
    expect(code).toBe(0);
    return JSON.parse(output).rows.map(
      (row: T.PrSnapshot) => row.context.number
    );
  }
  expect(await status("--pr", "8")).toEqual([8]);
  expect(await status("--queued-stack", "--stack-prs", "8,7")).toEqual([8, 7]);
  expect(reader.lookups).toBe(0);
  expect(await status("--stack", "--pr", "8")).toEqual([12, 8, 10]);
  expect(await status("--queued-stack", "--pr", "8")).toEqual([12, 8, 10]);
  expect(reader.lookups).toBe(2);
});

async function snapshot(
  facts: Partial<T.PullRequestFacts>,
  pending = false,
  reader = new Reader()
) {
  reader.facts = facts;
  reader.pending = pending;
  return readSnapshot({
    reader,
    context: seed,
    pendingHistory: "include",
    allowDraft: false,
  });
}

test("green checks cannot override a GitHub merge gate in status, single or stack mode", async () => {
  const clean = await snapshot({});
  expect(classifyPr(clean).kind).toBe("ready");
  const blocked: Partial<T.PullRequestFacts>[] = [
    { reviewDecision: "REVIEW_REQUIRED" },
    { reviewDecision: "CHANGES_REQUESTED" },
    { mergeStateStatus: "BEHIND" },
    { mergeStateStatus: "BLOCKED" },
    { mergeStateStatus: "UNKNOWN" },
    { mergeable: "UNKNOWN" },
    { mergeStateStatus: "UNSTABLE" },
    { isDraft: true },
  ];
  for (const facts of blocked) {
    const row = await snapshot(facts);
    expect(classifyPr(row).kind).toBe("blocker");
    expect(selectTierMajorStackDecision([clean, row]).kind).toBe("blocker");
    expect(renderStatusTable([row])).not.toEndWith("✅ |\n");
  }
});

test("pending checks can clear a block, and draft checks stay opt-in", async () => {
  const pending = await snapshot({ mergeStateStatus: "BLOCKED" }, true);
  expect(classifyPr(pending).kind).toBe("waiting");
  const draft = await snapshot({ isDraft: true, mergeStateStatus: "DRAFT" });
  expect(classifyPr(draft, true).kind).toBe("ready");
});

test("pending owner approval is a review gate on both GitHub read paths", async () => {
  const name = "Code Review Gate";
  for (const check of [
    parseFastCheck({ name, state: "ACTION_REQUIRED", bucket: "fail" }),
    mapRollupNode({ __typename: "CheckRun", name, status: "IN_PROGRESS" }),
  ]) {
    if (!check) throw new Error("missing review gate");
    const reader = new Reader();
    reader.check = check;
    const row = await snapshot({}, false, reader);
    expect(classifyPr(row)).toMatchObject({
      kind: "blocker",
      blocker: { kind: "merge-gate", reason: "review-required" },
    });
    expect(renderStatusTable([row])).toContain("review required");
  }
});

test("a push during a snapshot invalidates checks for the previous head", async () => {
  const reader = new Reader();
  reader.rollups.push({ oid: "new-head", state: "PENDING" });
  await expect(snapshot({}, false, reader)).rejects.toThrow(WatcherQueryError);
});
