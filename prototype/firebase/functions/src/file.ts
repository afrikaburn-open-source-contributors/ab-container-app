/* Filing one feedback record as an issue: the steps, with every bit of I/O passed in, so
   the tests can run them without Firebase or GitHub (ENG-004). index.ts supplies the real
   Firestore, Storage and GitHub calls. */

import { buildIssue } from "./issue.ts";
import { redact, type CreatedIssue, type NewIssue } from "./github.ts";
import { parseRecord, screenshotPathFor } from "./record.ts";

export interface FileSteps {
  /** Mark the record as being filed, if nobody has yet. False means leave it alone: it has
   *  been filed, has failed, or another run has it. */
  claim(): Promise<boolean>;
  /** A download URL for the screenshot at this path, or null if the file is not there. */
  screenshotUrl(path: string): Promise<string | null>;
  createIssue(issue: NewIssue): Promise<CreatedIssue>;
  markFiled(issue: CreatedIssue): Promise<void>;
  markFailed(error: string): Promise<void>;
  logError(message: string, fields: Record<string, unknown>): void;
}

export type Outcome = "skipped" | "filed" | "failed";

/** An error's message, short and with any secret cut out, fit for the record and the log. */
export function shortError(err: unknown, secrets: readonly string[]): string {
  const message = err instanceof Error ? err.message : String(err);
  return redact(message, secrets, 300) || "unknown error";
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
    if (!(await steps.claim())) return "skipped";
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
        screenshotMissing = true;
        steps.logError("Feedback screenshot path is not this record's", { id });
      } else {
        try {
          screenshotUrl = await steps.screenshotUrl(path);
        } catch (err) {
          steps.logError("Could not get the feedback screenshot", { id, error: shortError(err, secrets) });
        }
        screenshotMissing = screenshotUrl === null;
      }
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
