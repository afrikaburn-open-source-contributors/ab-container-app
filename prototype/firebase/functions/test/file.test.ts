import { test } from "node:test";
import assert from "node:assert/strict";
import { fileFeedback, type FileSteps } from "../src/file.ts";
import type { NewIssue } from "../src/github.ts";
import { bug, DEMO_URL, proposal } from "./fixtures.ts";

const ID = "Fb7kQ2mN9xLp3RtV1sWz";
const KEY = "-----BEGIN PRIVATE KEY-----\nMIIfakefakefakefake\n-----END PRIVATE KEY-----\n";

/** Steps that record what happened. Override any of them per test. */
function steps(overrides: Partial<FileSteps> = {}) {
  const log = {
    issues: [] as NewIssue[],
    filed: [] as number[],
    failed: [] as string[],
    errors: [] as Array<{ message: string; fields: Record<string, unknown> }>,
    screenshotPaths: [] as string[],
  };
  const s: FileSteps = {
    claim: async () => true,
    screenshotUrl: async (path) => {
      log.screenshotPaths.push(path);
      return `https://firebasestorage.googleapis.com/v0/b/demo/o/${encodeURIComponent(path)}?alt=media&token=t`;
    },
    createIssue: async (issue) => {
      log.issues.push(issue);
      return { number: 7, url: "https://github.com/afrikaburn-open-source-contributors/ab-container-app/issues/7" };
    },
    markFiled: async (issue) => {
      log.filed.push(issue.number);
    },
    markFailed: async (error) => {
      log.failed.push(error);
    },
    logError: (message, fields) => {
      log.errors.push({ message, fields });
    },
    ...overrides,
  };
  return { s, log };
}

function doc(record: object, extra: object = {}): Record<string, unknown> {
  return { ...structuredClone(record), status: "new", ...extra };
}

test("files a record, attaches its screenshot and marks it filed", async () => {
  const { s, log } = steps();
  const data = doc({ ...bug(), screenshot: `feedback/${ID}/screenshot.png` });
  assert.equal(await fileFeedback(ID, data, { demoUrl: DEMO_URL }, s, [KEY]), "filed");
  assert.deepEqual(log.screenshotPaths, [`feedback/${ID}/screenshot.png`]);
  assert.equal(log.issues.length, 1);
  assert.match(log.issues[0]!.body, /!\[Screenshot of the demo\]/);
  assert.deepEqual(log.filed, [7]);
  assert.deepEqual(log.failed, []);
});

test("does nothing when the record already has an issue number", async () => {
  let claimed = false;
  const { s, log } = steps({ claim: async () => ((claimed = true), true) });
  assert.equal(await fileFeedback(ID, doc(bug(), { issueNumber: 7 }), { demoUrl: DEMO_URL }, s, [KEY]), "skipped");
  assert.equal(claimed, false);
  assert.equal(log.issues.length, 0);
});

test("does nothing when another run has claimed it", async () => {
  const { s, log } = steps({ claim: async () => false });
  assert.equal(await fileFeedback(ID, doc(bug()), { demoUrl: DEMO_URL }, s, [KEY]), "skipped");
  assert.equal(log.issues.length, 0);
  assert.deepEqual(log.failed, []);
});

test("a malformed record is marked failed with a reason, not filed", async () => {
  const { s, log } = steps();
  assert.equal(await fileFeedback(ID, doc({ ...bug(), kind: "praise" }), { demoUrl: DEMO_URL }, s, [KEY]), "failed");
  assert.equal(log.issues.length, 0);
  assert.equal(log.failed.length, 1);
  assert.match(log.failed[0]!, /kind/);
  assert.equal(log.errors.length, 1);
});

test("a GitHub failure is marked failed, logged, not rethrown, and the key never appears", async () => {
  const { s, log } = steps({
    createIssue: async () => {
      throw new Error(`GitHub POST /repos/a/b/issues failed: 401 key was ${KEY}`);
    },
  });
  assert.equal(await fileFeedback(ID, doc(proposal()), { demoUrl: DEMO_URL }, s, [KEY]), "failed");
  assert.match(log.failed[0]!, /401/);
  assert.ok(!log.failed[0]!.includes("MIIfake"), "the key leaked into the record");
  assert.ok(!JSON.stringify(log.errors).includes("MIIfake"), "the key leaked into the log");
  assert.deepEqual(log.filed, []);
});

test("a screenshot path for another record is not followed; the issue is filed without it", async () => {
  const { s, log } = steps();
  const data = doc({ ...bug(), screenshot: "feedback/someoneElse/screenshot.png" });
  assert.equal(await fileFeedback(ID, data, { demoUrl: DEMO_URL }, s, [KEY]), "filed");
  assert.deepEqual(log.screenshotPaths, []);
  assert.match(log.issues[0]!.body, /could not be attached/);
});

test("a screenshot that cannot be fetched does not stop the issue", async () => {
  const { s, log } = steps({
    screenshotUrl: async () => {
      throw new Error("storage unavailable");
    },
  });
  const data = doc({ ...bug(), screenshot: `feedback/${ID}/screenshot.webp` });
  assert.equal(await fileFeedback(ID, data, { demoUrl: DEMO_URL }, s, [KEY]), "filed");
  assert.match(log.issues[0]!.body, /could not be attached/);
  assert.equal(log.errors.length, 1);
});

test("if recording the issue number fails, the record is not marked failed", async () => {
  const { s, log } = steps({
    markFiled: async () => {
      throw new Error("firestore unavailable");
    },
  });
  assert.equal(await fileFeedback(ID, doc(bug()), { demoUrl: DEMO_URL }, s, [KEY]), "filed");
  assert.deepEqual(log.failed, []);
  assert.equal(log.errors[0]!.fields.issueNumber, 7);
});

test("a failed claim is logged and nothing is filed", async () => {
  const { s, log } = steps({
    claim: async () => {
      throw new Error("transaction aborted");
    },
  });
  assert.equal(await fileFeedback(ID, doc(bug()), { demoUrl: DEMO_URL }, s, [KEY]), "failed");
  assert.equal(log.issues.length, 0);
  assert.equal(log.errors.length, 1);
});
