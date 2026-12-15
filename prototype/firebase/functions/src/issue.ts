/* Turning a feedback record into a GitHub issue (ENG-004).

   Everything in the record was typed or picked in a browser, so all of it is untrusted, and
   the issue is public. Before any of it goes into the issue:
   - an @-mention is broken with a zero-width joiner, so `@someone` notifies nobody;
   - HTML is escaped, so nothing renders as markup;
   - bidirectional-override and control characters are removed;
   - text inside inline code loses its backticks, so it cannot close the code early;
   - the note becomes a blockquote, every line prefixed `> `.
   `#123` references are left alone: at worst they link to an issue. */

import { KIND_LABELS, VERDICT_LABELS, type FeedbackRecord } from "./record.ts";
import type { NewIssue } from "./github.ts";

/** GitHub refuses bodies over 65 536 characters; this leaves room. */
export const MAX_BODY = 60_000;
/** GitHub's own limit on an issue title. */
export const MAX_TITLE = 256;

const ZWJ = "‍";

/** Control characters other than tab and newline, and the bidirectional controls that can
 *  make text read differently from what it is. */
const INVISIBLE = /[\u0000-\u0008\u000B-\u001F\u007F‪-‮⁦-⁩]/g;

function clean(text: string): string {
  return text.replace(/\r\n?/g, "\n").replace(INVISIBLE, "");
}

function noMentions(text: string): string {
  return text.replace(/@/g, "@" + ZWJ);
}

/** Text placed in the issue as Markdown prose, on one line. */
export function inline(text: string): string {
  const flat = clean(text).replace(/\s+/g, " ").trim();
  return noMentions(flat.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
}

/** Text placed in inline code. Backticks are removed so it cannot break out; mentions and
 *  HTML are inert inside code, so nothing else is needed. */
export function code(text: string): string {
  const flat = clean(text).replace(/`/g, "").replace(/\s+/g, " ").trim();
  return flat.length === 0 ? "(empty)" : "`" + flat + "`";
}

/** Multi-line text as a blockquote. */
export function quote(text: string): string {
  return clean(text)
    .trim()
    .split("\n")
    .map((line) => {
      const safe = inline(line);
      return safe.length === 0 ? ">" : `> ${safe}`;
    })
    .join("\n");
}

/** The page as a link into the demo, when it is a plain path; otherwise just the path. */
function pageLink(page: string, demoUrl: string): string {
  const shown = code(page);
  if (!/^\/[A-Za-z0-9\-._~/?=&%#:+,;]*$/.test(page) || page.startsWith("//")) return shown;
  return `[${shown}](${demoUrl.replace(/\/+$/, "")}${page})`;
}

function titleFor(record: FeedbackRecord): string {
  const words = clean(record.title).replace(/\s+/g, " ").trim();
  const full =
    record.kind === "bug" ? `Feedback: ${words}` : record.kind === "missing" ? `Feature request: ${words}` : words;
  const safe = noMentions(full);
  return safe.length > MAX_TITLE ? safe.slice(0, MAX_TITLE - 1) + "…" : safe;
}

const LABELS: Record<FeedbackRecord["kind"], string[]> = {
  bug: ["type: bug", "needs-triage"],
  missing: ["type: feature", "needs-triage"],
  proposal: ["needs-decision", "needs-triage"],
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
  const who = record.name.trim() ? inline(record.name) : "a product owner";

  if (record.kind === "proposal") {
    head.push(`A proposal in the demo, answered by **${who}**.`);
    head.push("### The proposal");
    head.push(ctx.element && ctx.element.text.trim() ? quote(ctx.element.text) : "_No proposal text was captured._");
    const answer = record.verdict === "" ? "No answer" : VERDICT_LABELS[record.verdict];
    head.push(`**The product owner's answer:** ${answer}`);
    if (record.note.trim()) head.push("### Their note", quote(record.note));
  } else {
    head.push(`**${KIND_LABELS[record.kind]}**, sent by **${who}**.`);
    head.push("### What they said", quote(record.note));
  }

  const where: string[] = ["### Where"];
  where.push(`- **Page:** ${pageLink(ctx.page, options.demoUrl)}`);
  where.push(`- **Viewing as:** ${inline(ctx.role) || "_unknown_"}`);
  where.push(`- **Moment:** ${inline(ctx.moment) || "_unknown_"}`);
  where.push(`- **Demo clock:** ${inline(ctx.clock) || "_unknown_"}`);
  if (ctx.element) {
    const el = ctx.element;
    where.push(`- **Picked element:** ${code(el.selector)}`);
    if (el.text.trim()) where.push(`  - Text: ${code(el.text)}`);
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
  return { title: titleFor(record), body: fit(main, footer), labels: [...LABELS[record.kind]] };
}

/** Join the body and footer, cutting the body (at a line break where it can) so the whole
 *  stays under MAX_BODY. The footer, with the feedback id, always survives. */
function fit(main: string, footer: string): string {
  const whole = `${main}\n\n${footer}`;
  if (whole.length <= MAX_BODY) return whole;
  const marker = "\n\n_(Cut short to fit in a GitHub issue.)_";
  const room = MAX_BODY - footer.length - marker.length - 2;
  let cut = main.slice(0, room);
  const lastBreak = cut.lastIndexOf("\n");
  if (lastBreak > room - 500) cut = cut.slice(0, lastBreak);
  return `${cut}${marker}\n\n${footer}`;
}
