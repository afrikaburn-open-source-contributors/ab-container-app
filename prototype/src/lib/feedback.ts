/* Product owner feedback: the record a product owner sends from the demo (ENG-004).

   This file is the contract. prototype/firebase/firestore.rules enforces the same shape and
   limits on the server, and prototype/firebase/functions turns each record into a GitHub
   issue. Change one and you change all three. Nothing here touches the browser or Firebase,
   so test/feedback.test.ts can test it directly. */

/** `bug` and `missing` come from the Feedback button. `proposal` comes from a "Proposed" tag:
 *  the demo shows something the scope pack only proposed, and the product owner says
 *  whether to build it (AGENTS.md: proposed items go to the product owners). */
export type FeedbackKind = "bug" | "missing" | "proposal";

/** The two kinds a product owner chooses between in the panel. */
export const FEEDBACK_KINDS: Record<"bug" | "missing", string> = {
  bug: "Something is wrong",
  missing: "Something is missing",
};

export type Verdict = "" | "yes" | "no" | "discuss";

/** A product owner's answer to a proposal. Empty for the other kinds. */
export const VERDICTS: Record<Exclude<Verdict, "">, string> = {
  yes: "Yes, build it",
  no: "No, leave it out",
  discuss: "Not sure: let's discuss it",
};

/** The limits, mirrored in firestore.rules. Kept generous: a product owner writing a long
 *  note is the point. */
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

export const MIN_TITLE = 3;

/** The screenshot may be at most this big (storage.rules says the same). The demo re-encodes
 *  pictures before upload (feedback.tsx), so a real one is far smaller; the limit is a cap on
 *  abuse, not a target. */
export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024;

/** All screenshots together may take at most this much space. storage.rules refuses an upload
 *  that would go over it, using the running total the function keeps in meta/usage. */
export const MAX_TOTAL_SCREENSHOT_BYTES = 500 * 1024 * 1024;

/** At most this many issues are filed in a day (South African time). After that the function
 *  holds the rest (`status: "held"`) for a maintainer. Mirrored in functions/src. */
export const DAILY_ISSUE_LIMIT = 30;

/** Pictures are redrawn (feedback.tsx) so their longest side is at most this many pixels.
 *  Redrawing also drops a photo's EXIF data, such as where it was taken. */
export const MAX_SCREENSHOT_SIDE = 1920;

export const SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export type ScreenshotType = (typeof SCREENSHOT_TYPES)[number];

/** The picked element, described so a developer can find it. Never its value: an input's
 *  contents stay out of the record. */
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

/** What the form collects; the context comes from the demo. */
export interface FeedbackDraft {
  kind: FeedbackKind;
  title: string;
  note: string;
  name: string;
  verdict: Verdict;
}

/** The Firestore document, minus `createdAt`, which the browser sets to the server time. */
export interface FeedbackRecord extends FeedbackDraft {
  context: FeedbackContext;
  screenshot: string | null;
  status: "new";
}

/** Collapse runs of whitespace, trim and cut to `max` characters. */
export function clip(value: string, max: number): string {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length > max ? flat.slice(0, max - 1) + "…" : flat;
}

/** The same, for multi-line text: keeps line breaks, trims each end. */
export function clipNote(value: string, max: number): string {
  const tidy = value.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
  return tidy.length > max ? tidy.slice(0, max - 1) + "…" : tidy;
}

/** Problems with the draft, in the words the form shows. Empty means it can be sent. */
export function draftProblems(draft: FeedbackDraft): string[] {
  const problems: string[] = [];
  const title = clip(draft.title, LIMITS.title);
  if (title.length < MIN_TITLE) problems.push("Give it a short title.");
  if (draft.kind === "proposal") {
    // The answer is the point; the note is optional.
    if (!(draft.verdict in VERDICTS)) problems.push("Say whether the app should do this.");
  } else {
    if (clipNote(draft.note, LIMITS.note).length === 0) problems.push("Say what is wrong or missing.");
    if (!(draft.kind in FEEDBACK_KINDS)) problems.push("Choose what kind of feedback it is.");
  }
  return problems;
}

/** The proposal's own words: the text of the block around a "Proposed" tag, without the
 *  tag's label. */
export function proposalText(blockText: string): string {
  return clip(blockText.replace(/^\s*Proposed\s*[·:]?\s*/i, ""), LIMITS.text);
}

/** The issue title for a proposal, made from its words. */
export function proposalTitle(blockText: string): string {
  const words = proposalText(blockText) || "a proposal in the demo";
  return clip(`Decide: ${words}`, 90);
}

/** The storage path for a record's screenshot. storage.rules accepts only this shape. */
export function screenshotPath(id: string, type: ScreenshotType): string {
  const ext = type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp";
  return `feedback/${id}/screenshot.${ext}`;
}

/** The size to redraw a picture at: the longest side at most `max`, never enlarged. */
export function fitWithin(width: number, height: number, max = MAX_SCREENSHOT_SIDE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** A short description of the browser, such as "Chrome 131 on macOS", instead of the full
 *  user-agent string: enough to reproduce a bug, and less about the person. */
export function browserSummary(ua: string): string {
  const os = /iPhone|iPad|iPod/.test(ua) ? "iOS"
    : /Android/.test(ua) ? "Android"
    : /CrOS/.test(ua) ? "ChromeOS"
    : /Mac OS X|Macintosh/.test(ua) ? "macOS"
    : /Windows/.test(ua) ? "Windows"
    : /Linux/.test(ua) ? "Linux"
    : "";
  const match = (re: RegExp) => ua.match(re)?.[1];
  let browser = "";
  let v: string | undefined;
  if ((v = match(/Edg(?:e|A|iOS)?\/(\d+)/))) browser = `Edge ${v}`;
  else if ((v = match(/OPR\/(\d+)/))) browser = `Opera ${v}`;
  else if ((v = match(/SamsungBrowser\/(\d+)/))) browser = `Samsung Internet ${v}`;
  else if ((v = match(/(?:Firefox|FxiOS)\/(\d+)/))) browser = `Firefox ${v}`;
  else if ((v = match(/(?:Chrome|CriOS)\/(\d+)/))) browser = `Chrome ${v}`;
  else if (/Safari\//.test(ua) && (v = match(/Version\/(\d+)/))) browser = `Safari ${v}`;
  const parts = [browser || "Another browser", os && `on ${os}`].filter(Boolean);
  return clip(parts.join(" "), LIMITS.userAgent);
}

const ID_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/** A Firestore-style id (20 characters), made in the browser before the first attempt, so a
 *  retry writes the same record instead of a second one. */
export function newRecordId(random: (n: number) => Uint8Array): string {
  return Array.from(random(20), (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
}

export function isScreenshotType(type: string): type is ScreenshotType {
  return (SCREENSHOT_TYPES as readonly string[]).includes(type);
}

/** Build the record exactly as firestore.rules expects it: every field present, every
 *  string within its limit. */
export function buildRecord(draft: FeedbackDraft, context: FeedbackContext, screenshot: string | null): FeedbackRecord {
  const el = context.element;
  return {
    kind: draft.kind,
    title: clip(draft.title, LIMITS.title),
    note: clipNote(draft.note, LIMITS.note),
    name: clip(draft.name, LIMITS.name),
    verdict: draft.kind === "proposal" ? draft.verdict : "",
    context: {
      page: clip(context.page, LIMITS.page),
      role: clip(context.role, LIMITS.role),
      moment: clip(context.moment, LIMITS.moment),
      clock: clip(context.clock, LIMITS.clock),
      theme: context.theme === "dark" ? "dark" : "light",
      element: el
        ? {
            selector: clip(el.selector, LIMITS.selector),
            text: clip(el.text, LIMITS.text),
            tag: clip(el.tag, LIMITS.tag),
            label: clip(el.label, LIMITS.label),
          }
        : null,
      viewport: clip(context.viewport, LIMITS.viewport),
      userAgent: clip(context.userAgent, LIMITS.userAgent),
    },
    screenshot,
    status: "new",
  };
}

/* ── Describing the picked element ──────────────────────────────────────────────────────
   Written against this small interface, not the DOM, so the tests can build a tree by hand.
   A real Element satisfies it. */

export interface NodeLike {
  tagName: string;
  id: string;
  parentElement: NodeLike | null;
  children: ArrayLike<NodeLike>;
  getAttribute(name: string): string | null;
}

const STABLE_ATTRS = ["data-testid", "aria-label", "name"] as const;

function cssEscape(value: string): string {
  return value.replace(/["\\]/g, "\\$&");
}

/** An id that looks generated (React's useId: `:r1:`, `«r1»` or `_r_1_`; or long hex) would
 *  not be stable between visits, so it is not used. */
function stableId(id: string): boolean {
  return id.length > 0 && id.length <= 60 && !/[:«»]/.test(id) && !/^_r_/.test(id) && !/^[0-9a-f]{12,}$/i.test(id);
}

function step(node: NodeLike): string {
  const tag = node.tagName.toLowerCase();
  for (const attr of STABLE_ATTRS) {
    const v = node.getAttribute(attr);
    if (v && v.length <= 80) return `${tag}[${attr}="${cssEscape(v)}"]`;
  }
  const parent = node.parentElement;
  if (!parent) return tag;
  const same = Array.from(parent.children).filter((c) => c.tagName === node.tagName);
  return same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(node) + 1})` : tag;
}

/** A CSS selector a developer can paste into the console to find the element again. Stops
 *  at the nearest stable id, or after six steps, so it stays readable. */
export function selectorFor(node: NodeLike): string {
  const parts: string[] = [];
  let current: NodeLike | null = node;
  while (current && parts.length < 6) {
    if (stableId(current.id)) {
      parts.unshift(`#${current.id}`);
      break;
    }
    const tag = current.tagName.toLowerCase();
    if (tag === "html" || tag === "body") break;
    parts.unshift(step(current));
    if (STABLE_ATTRS.some((a) => current!.getAttribute(a))) break;
    current = current.parentElement;
  }
  return parts.join(" > ") || node.tagName.toLowerCase();
}

/** Tags whose contents are what a person typed. Their text is never captured. */
const FIELD_TAGS = new Set(["input", "textarea", "select"]);

export function describeElement(node: NodeLike, visibleText: string): PickedElement {
  const tag = node.tagName.toLowerCase();
  const label = node.getAttribute("aria-label") ?? node.getAttribute("title") ?? node.getAttribute("placeholder") ?? "";
  return {
    selector: clip(selectorFor(node), LIMITS.selector),
    text: FIELD_TAGS.has(tag) ? "" : clip(visibleText, LIMITS.text),
    tag: clip(tag, LIMITS.tag),
    label: clip(label, LIMITS.label),
  };
}
