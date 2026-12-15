/* The strings and limits copied from the demo's contract must still match it. If this
   fails, prototype/src/lib/feedback.ts changed: update src/record.ts to match. */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KIND_LABELS, LIMITS, VERDICT_LABELS } from "../src/record.ts";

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
