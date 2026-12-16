/* The strings and limits copied from the demo's contract must still match it. If this
   fails, prototype/src/lib/feedback.ts changed: update src/record.ts to match. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DAILY_ISSUE_LIMIT,
  KIND_LABELS,
  LIMITS,
  MAX_SCREENSHOT_BYTES,
  MAX_TOTAL_SCREENSHOT_BYTES,
  screenshotRecordId,
  VERDICT_LABELS,
} from "../src/record.ts";

const contract = readFileSync(new URL("../../../src/lib/feedback.ts", import.meta.url), "utf8");

function block(name: string): string {
  const start = contract.indexOf(`export const ${name}`);
  assert.ok(start >= 0, `${name} is no longer in feedback.ts`);
  return contract.slice(start, contract.indexOf("};", start));
}

test("the kind labels match FEEDBACK_KINDS", () => {
  const kinds = block("FEEDBACK_KINDS");
  for (const [key, label] of Object.entries(KIND_LABELS)) assert.ok(kinds.includes(`${key}: ${JSON.stringify(label)}`), `${key}: ${label}`);
});

test("the answer labels match VERDICTS", () => {
  const verdicts = block("VERDICTS");
  for (const [key, label] of Object.entries(VERDICT_LABELS)) assert.ok(verdicts.includes(`${key}: ${JSON.stringify(label)}`), `${key}: ${label}`);
});

test("the limits match LIMITS", () => {
  const limits = block("LIMITS");
  for (const [key, value] of Object.entries(LIMITS)) assert.match(limits, new RegExp(`\\b${key}: ${value},`), `${key}: ${value}`);
});

test("the kinds and answers are still the ones this function knows", () => {
  assert.ok(contract.includes('export type FeedbackKind = "bug" | "missing" | "proposal";'));
  assert.ok(contract.includes('export type Verdict = "" | "yes" | "no" | "discuss";'));
});

test("the screenshot limits and the daily cap match feedback.ts and the storage rules", () => {
  const rules = readFileSync(new URL("../../storage.rules", import.meta.url), "utf8");
  assert.ok(contract.includes("export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024;"));
  assert.ok(contract.includes("export const MAX_TOTAL_SCREENSHOT_BYTES = 500 * 1024 * 1024;"));
  assert.ok(contract.includes(`export const DAILY_ISSUE_LIMIT = ${DAILY_ISSUE_LIMIT};`));
  assert.equal(MAX_SCREENSHOT_BYTES, 2 * 1024 * 1024);
  assert.equal(MAX_TOTAL_SCREENSHOT_BYTES, 500 * 1024 * 1024);
  assert.ok(rules.includes("request.resource.size <= 2 * 1024 * 1024"), "storage.rules per-file limit");
  assert.ok(rules.includes("<= 500 * 1024 * 1024"), "storage.rules total limit");
});

test("the screenshot paths this function accepts are the ones feedback.ts makes", () => {
  assert.ok(contract.includes("return `feedback/${id}/screenshot.${ext}`;"));
  assert.ok(contract.includes('type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp"'));
  for (const ext of ["png", "jpg", "webp"]) assert.equal(screenshotRecordId(`feedback/abc/screenshot.${ext}`), "abc");
});
