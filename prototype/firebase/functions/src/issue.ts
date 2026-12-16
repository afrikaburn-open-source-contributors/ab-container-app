/* Turning a feedback record into a GitHub issue (ENG-004).

   Everything in the record was typed or picked in a browser by someone nobody has verified,
   and the issue is public. So none of it is ever rendered as Markdown:
   - the note and the proposal's words go in fenced code blocks, with a fence longer than
     any run of backticks in them, so nothing inside can close the block;
   - every other field (name, role, moment, clock, page, element, browser) goes in inline
     code, with its backticks removed so it cannot close the code early.
   Inside code, GitHub renders no links, images, HTML, task lists, @-mentions or
   cross-references, and creates no backlinks.

   The title cannot hold code, so in it @-mentions, `owner/repo#1` and `GH-1` references
   and URLs are broken with a zero-width joiner, after any invisible characters the sender
   put there are removed.

   Control characters and bidirectional overrides are removed everywhere, so text cannot
   read differently from what it is. The name is shown as given, and said to be unverified. */

import { KIND_LABELS, VERDICT_LABELS, type FeedbackRecord } from "./record.ts";
import type { NewIssue } from "./github.ts";

/** GitHub refuses bodies over 65 536 characters; this leaves room. */
export const MAX_BODY = 60_000;
/** GitHub's own limit on an issue title. */
export const MAX_TITLE = 256;

const ZWJ = "\u200D";

/** Control characters other than tab and newline, and the bidirectional controls that can
 *  make text read differently from what it is. */
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;
/** Characters that show as nothing. Removed from the title, where a sender could use them
 *  to hide a mention or reference from the breaking below. */
const INVISIBLE = /[\u200B-\u200F\u061C\u2060-\u2064\uFEFF]/g;

function clean(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(CONTROL, "");
}

/** Text as inline code, on one line. Backticks are removed so it cannot break out. */
export function code(text: string): string {
  const flat = clean(text).replace(/`/g, "").replace(/\s+/g, " ").trim();
  return flat.length === 0 ? "(empty)" : "`" + flat + "`";
}

/** Multi-line text as a fenced code block that nothing inside can close. */
export function fenced(text: string): string {
  const body = clean(text).replace(/\t/g, "    ").trim();
  const longestRun = Math.max(0, ...(body.match(/`+/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return `${fence}text\n${body}\n${fence}`;
}

/** Break what GitHub would turn into a notification, a reference or a link. */
function breakReferences(text: string): string {
  return text
    .replace(/@/g, "@" + ZWJ)
    .replace(/#(?=\d)/g, "#" + ZWJ)
    .replace(/\b(GH)-(?=\d)/gi, `$1${ZWJ}-`)
    .replace(/:\/\//g, ":" + ZWJ + "//")
    .replace(/\bwww\./gi, (m) => m.slice(0, 3) + ZWJ + ".");
}

export function issueTitle(record: FeedbackRecord): string {
  const words = clean(record.title).replace(INVISIBLE, "").replace(/\s+/g, " ").trim() || "(no title)";
  const full =
    record.kind === "bug" ? `Feedback: ${words}` : record.kind === "missing" ? `Feature request: ${words}` : words;
  const safe = breakReferences(full);
  return safe.length > MAX_TITLE ? safe.slice(0, MAX_TITLE - 1) + "…" : safe;
}

/** The page as a link into the demo, when it is a plain path within it; otherwise inert
 *  code. A path with `..`, `//` or a backslash could lead out of the demo, so is not linked. */
export function pageLink(page: string, demoUrl: string): string {
  const shown = code(page);
  const path = page.split(/[?#]/)[0] ?? "";
  const plain =
    /^\/[A-Za-z0-9\-._~/?=&%#:+,;]*$/.test(page) &&
    !page.includes("//") &&
    !page.includes("\\") &&
    !/%2e|%2f|%5c/i.test(page) &&
    !path.split("/").includes("..");
  return plain ? `[${shown}](${demoUrl.replace(/\/+$/, "")}${page})` : shown;
}

const LABELS: Record<FeedbackRecord["kind"], string[]> = {
  bug: ["type: bug", "needs-triage"],
  missing: ["type: feature", "needs-triage"],
  proposal: ["type: question", "needs-decision", "needs-triage"],
};

export interface IssueOptions {
  /** The demo's address, without a trailing slash, e.g. the GitHub Pages URL. */
  demoUrl: string;
  /** A download URL for the screenshot, if there is one. */
  screenshotUrl?: string | null;
  /** Set when the record has a screenshot that could not be attached. */
  screenshotMissing?: boolean;
}

export function buildIssue(record: FeedbackRecord, id: string, options: IssueOptions): NewIssue {
  const ctx = record.context;
  const head: string[] = [];
  const who = record.name.trim()
    ? `Name given (not verified): ${code(record.name)}`
    : "Sent by someone who didn't give a name.";

  if (record.kind === "proposal") {
    head.push("**A proposal in the demo, answered from the feedback button.**", who);
    head.push("### The proposal");
    head.push(ctx.element && ctx.element.text.trim() ? fenced(ctx.element.text) : "_No proposal text was captured._");
    const answer = record.verdict === "" ? "No answer" : VERDICT_LABELS[record.verdict];
    head.push(`**The answer given:** ${answer}`);
    head.push("Confirm this answer with the product owner before recording a decision.");
    if (record.note.trim()) head.push("### Their note", fenced(record.note));
  } else {
    head.push(`**${KIND_LABELS[record.kind]}**`, who);
    head.push("### What they said", fenced(record.note));
  }

  const where: string[] = ["### Where"];
  where.push(`- **Page:** ${pageLink(ctx.page, options.demoUrl)}`);
  where.push(`- **Viewing as:** ${code(ctx.role)}`);
  where.push(`- **Moment:** ${code(ctx.moment)}`);
  where.push(`- **Demo clock:** ${code(ctx.clock)}`);
  if (ctx.element) {
    const el = ctx.element;
    where.push(`- **Picked element:** ${code(el.selector)}`);
    if (el.text.trim() && record.kind !== "proposal") where.push(`  - Text: ${code(el.text)}`);
    if (el.label.trim()) where.push(`  - Label: ${code(el.label)}`);
    where.push(`  - Tag: ${code(el.tag)}`);
  } else {
    where.push("- **Picked element:** none (about the whole page)");
  }
  where.push(`- **Viewport:** ${code(ctx.viewport)}`);
  where.push(`- **Browser:** ${code(ctx.userAgent)}`);
  where.push(`- **Theme:** ${ctx.theme === "dark" ? "dark" : "light"}`);

  const shot: string[] = [];
  if (options.screenshotUrl) {
    shot.push("### Screenshot", `![Screenshot of the demo](${options.screenshotUrl})`);
  } else if (options.screenshotMissing) {
    shot.push("_A screenshot was sent but could not be attached._");
  }

  const footer = `---\nSent from the clickable demo's feedback button (ENG-004). Feedback id: ${code(id)}.`;
  const main = [...head, where.join("\n"), ...shot].join("\n\n");
  return { title: issueTitle(record), body: fit(main, footer), labels: [...LABELS[record.kind]] };
}

/** Join the body and footer so the whole stays under MAX_BODY, cutting the body if it must.
 *  A cut inside a code block would leave it open, so the cut closes it with the same fence.
 *  The footer, with the feedback id, always survives. */
function fit(main: string, footer: string): string {
  const whole = `${main}\n\n${footer}`;
  if (whole.length <= MAX_BODY) return whole;
  const marker = "\n\n_(Cut short to fit in a GitHub issue.)_";
  const room = MAX_BODY - footer.length - marker.length - 200;
  let cut = main.slice(0, room);
  const lastBreak = cut.lastIndexOf("\n");
  if (lastBreak > room - 500) cut = cut.slice(0, lastBreak);
  // Close a fence left open by the cut: find fence lines, and if an odd one is open, close it.
  let open: string | null = null;
  for (const line of cut.split("\n")) {
    const m = /^(`{3,})(text)?$/.exec(line);
    if (!m) continue;
    if (open === null && m[2] === "text") open = m[1] ?? null;
    else if (open !== null && m[1] === open && m[2] === undefined) open = null;
  }
  if (open !== null) cut += `\n${open}`;
  return `${cut}${marker}\n\n${footer}`;
}
