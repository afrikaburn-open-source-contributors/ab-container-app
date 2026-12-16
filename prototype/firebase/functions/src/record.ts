/* The feedback record, as this function reads it (ENG-004).

   The contract is prototype/src/lib/feedback.ts; this package cannot import it, so the few
   strings and limits it needs are copied here. test/drift.test.ts reads feedback.ts and
   fails if a copy no longer matches it.

   Firestore rules check every record before it is written, but this function checks again:
   the record ends up in a public issue, and a rule can be wrong. A missing or mistyped field
   is an error; a string that is too long is cut to its limit. */

export type FeedbackKind = "bug" | "missing" | "proposal";
export type Verdict = "" | "yes" | "no" | "discuss";

/** Copied from FEEDBACK_KINDS in feedback.ts. */
export const KIND_LABELS: Record<"bug" | "missing", string> = {
  bug: "Something is wrong",
  missing: "Something is missing",
};

/** Copied from VERDICTS in feedback.ts. */
export const VERDICT_LABELS: Record<Exclude<Verdict, "">, string> = {
  yes: "Yes, build it",
  no: "No, leave it out",
  discuss: "Not sure: let's discuss it",
};

/** Copied from LIMITS in feedback.ts. */
export const LIMITS = {
  title: 120,
  note: 4000,
  name: 80,
  page: 300,
  role: 40,
  moment: 80,
  clock: 40,
  selector: 500,
  text: 300,
  tag: 30,
  label: 200,
  viewport: 20,
  userAgent: 400,
} as const;

/** Copied from feedback.ts. storage.rules enforces the two screenshot limits; this function
 *  keeps the running total they rely on (src/screenshot.ts). */
export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024;
export const MAX_TOTAL_SCREENSHOT_BYTES = 500 * 1024 * 1024;

/** Copied from feedback.ts: at most this many issues are filed in a day, South African time.
 *  After that, records are held for a maintainer (src/file.ts). */
export const DAILY_ISSUE_LIMIT = 30;

/** The day a moment falls on in South Africa, as YYYY-MM-DD. The daily limit counts by it. */
export function dayKey(date: Date): string {
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export interface PickedElement {
  selector: string;
  text: string;
  tag: string;
  label: string;
}

export interface FeedbackContext {
  page: string;
  role: string;
  moment: string;
  clock: string;
  theme: "light" | "dark";
  element: PickedElement | null;
  viewport: string;
  userAgent: string;
}

export interface FeedbackRecord {
  kind: FeedbackKind;
  title: string;
  note: string;
  name: string;
  verdict: Verdict;
  context: FeedbackContext;
  screenshot: string | null;
}

export class RecordError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecordError";
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(obj: Record<string, unknown>, key: string, max: number, where: string): string {
  const value = obj[key];
  if (typeof value !== "string") throw new RecordError(`${where}${key} is missing or not text`);
  return value.length > max ? value.slice(0, max) : value;
}

/** Check a Firestore document's data and return it as a record. Throws a RecordError that
 *  names the first field that is wrong. */
export function parseRecord(data: unknown): FeedbackRecord {
  if (!isObject(data)) throw new RecordError("the record is empty");
  const kind = data.kind;
  if (kind !== "bug" && kind !== "missing" && kind !== "proposal") throw new RecordError("kind is not bug, missing or proposal");
  const verdict = data.verdict;
  if (verdict !== "" && verdict !== "yes" && verdict !== "no" && verdict !== "discuss") {
    throw new RecordError("verdict is not one of the answers");
  }
  if (kind === "proposal" && verdict === "") throw new RecordError("a proposal came without an answer");

  const title = str(data, "title", LIMITS.title, "");
  if (title.trim().length === 0) throw new RecordError("title is empty");
  const note = str(data, "note", LIMITS.note, "");
  if (kind !== "proposal" && note.trim().length === 0) throw new RecordError("note is empty");
  const name = str(data, "name", LIMITS.name, "");

  const ctx = data.context;
  if (!isObject(ctx)) throw new RecordError("context is missing");
  const theme = ctx.theme;
  if (theme !== "light" && theme !== "dark") throw new RecordError("context.theme is not light or dark");

  let element: PickedElement | null = null;
  if (ctx.element !== null) {
    if (!isObject(ctx.element)) throw new RecordError("context.element is not an element or null");
    const el = ctx.element;
    element = {
      selector: str(el, "selector", LIMITS.selector, "context.element."),
      text: str(el, "text", LIMITS.text, "context.element."),
      tag: str(el, "tag", LIMITS.tag, "context.element."),
      label: str(el, "label", LIMITS.label, "context.element."),
    };
  }

  const screenshot = data.screenshot;
  if (screenshot !== null && typeof screenshot !== "string") throw new RecordError("screenshot is not a path or null");

  return {
    kind,
    title,
    note,
    name,
    verdict: kind === "proposal" ? verdict : "",
    context: {
      page: str(ctx, "page", LIMITS.page, "context."),
      role: str(ctx, "role", LIMITS.role, "context."),
      moment: str(ctx, "moment", LIMITS.moment, "context."),
      clock: str(ctx, "clock", LIMITS.clock, "context."),
      theme,
      element,
      viewport: str(ctx, "viewport", LIMITS.viewport, "context."),
      userAgent: str(ctx, "userAgent", LIMITS.userAgent, "context."),
    },
    screenshot,
  };
}

const SCREENSHOT_PATH = /^feedback\/([A-Za-z0-9_-]{1,128})\/screenshot\.(png|jpg|webp)$/;

/** The record id a storage path is the screenshot of, or null if the path is not a
 *  feedback screenshot. The storage triggers ignore every other object. */
export function screenshotRecordId(path: string): string | null {
  return SCREENSHOT_PATH.exec(path)?.[1] ?? null;
}

/** The screenshot's storage path, if it is the one shape storage.rules accepts for this
 *  record; null otherwise. A path for another record, or anywhere else, is never followed. */
export function screenshotPathFor(id: string, value: string | null): string | null {
  if (value === null) return null;
  return screenshotRecordId(value) === id ? value : null;
}

/** A Firebase Storage download URL. The token makes it unguessable; the issue that shows it
 *  is public anyway. */
export function downloadUrl(bucket: string, path: string, token: string): string {
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(path)}?alt=media&token=${encodeURIComponent(token)}`;
}
