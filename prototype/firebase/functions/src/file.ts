/* Filing one feedback record as an issue: the steps, with every bit of I/O passed in, so
   the tests can run them without Firebase or GitHub (ENG-004). index.ts supplies the real
   Firestore, Storage and GitHub calls.

   A record moves from `new` to `filing` (claimed), then to `filed` or `failed`; or from
   `new` to `held`, when the day's DAILY_ISSUE_LIMIT is used up. */

import { buildIssue } from "./issue.ts";
import { redact, type CreatedIssue, type NewIssue } from "./github.ts";
import { DAILY_ISSUE_LIMIT, parseRecord, screenshotPathFor } from "./record.ts";

export type ClaimResult = "claimed" | "held" | "skip";

/** What the claim transaction does, given the record as it is now and the day's count.
 *  - "skip": the record has been dealt with already (filed, failed, held, or another run
 *    has it), so nothing is written.
 *  - "held": the day's limit is used up; the record is marked held and not filed.
 *  - "claimed": the count goes up by one and the record is marked filing. */
export function claimDecision(current: Record<string, unknown> | undefined, dailyCount: unknown): ClaimResult {
  if (!current) return "skip";
  if (current.issueNumber !== undefined && current.issueNumber !== null) return "skip";
  if (current.status !== "new") return "skip";
  const count = typeof dailyCount === "number" && Number.isFinite(dailyCount) ? dailyCount : 0;
  return count >= DAILY_ISSUE_LIMIT ? "held" : "claimed";
}

/** How long to wait between looks for a screenshot that has not arrived yet: the browser
 *  writes the record first and uploads the screenshot after it. 45 seconds in all. */
export const SCREENSHOT_WAITS_MS = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000] as const;

export interface FileSteps {
  /** Claim the record (see claimDecision), in one transaction with the day's count. */
  claim(): Promise<ClaimResult>;
  /** A download URL for the screenshot at this path, or null if the file is not there yet. */
  screenshotUrl(path: string): Promise<string | null>;
  sleep(ms: number): Promise<void>;
  createIssue(issue: NewIssue): Promise<CreatedIssue>;
  markFiled(issue: CreatedIssue): Promise<void>;
  markFailed(error: string): Promise<void>;
  logError(message: string, fields: Record<string, unknown>): void;
}

export type Outcome = "skipped" | "held" | "filed" | "failed";

/** An error's message, short and with any secret cut out, fit for the record and the log. */
export function shortError(err: unknown, secrets: readonly string[]): string {
  const message = err instanceof Error ? err.message : String(err);
  return redact(message, secrets, 300) || "unknown error";
}

/** Look for the screenshot, waiting for it to arrive. Null if it never did or could not be
 *  read; the issue is then filed without it. */
async function waitForScreenshot(id: string, path: string, steps: FileSteps, secrets: readonly string[]): Promise<string | null> {
  for (let attempt = 0; ; attempt++) {
    try {
      const url = await steps.screenshotUrl(path);
      if (url !== null) return url;
    } catch (err) {
      steps.logError("Could not get the feedback screenshot", { id, error: shortError(err, secrets) });
      return null;
    }
    const wait = SCREENSHOT_WAITS_MS[attempt];
    if (wait === undefined) return null;
    await steps.sleep(wait);
  }
}

export async function fileFeedback(
  id: string,
  data: unknown,
  options: { demoUrl: string },
  steps: FileSteps,
  secrets: readonly string[],
): Promise<Outcome> {
  const existing = (data ?? {}) as { issueNumber?: unknown };
  if (existing.issueNumber !== undefined && existing.issueNumber !== null) return "skipped";
  try {
    const claim = await steps.claim();
    if (claim === "skip") return "skipped";
    if (claim === "held") return "held";
  } catch (err) {
    // Nothing was written, so the record still says "new".
    steps.logError("Could not claim feedback for filing", { id, error: shortError(err, secrets) });
    return "failed";
  }

  let created: CreatedIssue;
  try {
    const record = parseRecord(data);

    let screenshotUrl: string | null = null;
    let screenshotMissing = false;
    if (record.screenshot !== null) {
      const path = screenshotPathFor(id, record.screenshot);
      if (path === null) {
        steps.logError("Feedback screenshot path is not this record's", { id });
      } else {
        screenshotUrl = await waitForScreenshot(id, path, steps, secrets);
      }
      screenshotMissing = screenshotUrl === null;
    }

    const issue = buildIssue(record, id, { demoUrl: options.demoUrl, screenshotUrl, screenshotMissing });
    created = await steps.createIssue(issue);
  } catch (err) {
    const error = shortError(err, secrets);
    steps.logError("Could not file feedback as an issue", { id, error });
    try {
      await steps.markFailed(error);
    } catch (markErr) {
      steps.logError("Could not mark feedback as failed", { id, error: shortError(markErr, secrets) });
    }
    return "failed";
  }

  // The issue exists now. If recording that fails, the record must not say "failed", or a
  // maintainer re-running it would file the same feedback twice.
  try {
    await steps.markFiled(created);
  } catch (err) {
    steps.logError("Filed feedback as an issue but could not record it", {
      id,
      issueNumber: created.number,
      error: shortError(err, secrets),
    });
  }
  return "filed";
}
