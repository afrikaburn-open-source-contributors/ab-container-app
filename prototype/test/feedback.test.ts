import { test } from "node:test";
import assert from "node:assert/strict";
import {
  browserSummary,
  buildRecord,
  clip,
  clipNote,
  describeElement,
  draftProblems,
  fitWithin,
  LIMITS,
  newRecordId,
  proposalText,
  proposalTitle,
  screenshotPath,
  selectorFor,
  type FeedbackContext,
  type NodeLike,
} from "../src/lib/feedback.ts";

/* A hand-built tree standing in for the DOM. */
function node(tagName: string, attrs: Record<string, string> = {}, children: NodeLike[] = []): NodeLike {
  const n: NodeLike = {
    tagName: tagName.toUpperCase(),
    id: attrs.id ?? "",
    parentElement: null,
    children,
    getAttribute: (name) => attrs[name] ?? null,
  };
  for (const c of children) c.parentElement = n;
  return n;
}

const context: FeedbackContext = {
  page: "/camp/request/new",
  role: "Project lead",
  moment: "Requests open · Tue 2 Mar",
  clock: "Tue 2 Mar, 09:00",
  theme: "light",
  element: { selector: "main > button", text: "Pay R 7 300", tag: "button", label: "" },
  viewport: "1280×800",
  userAgent: "Mozilla/5.0 (test)",
};

test("a draft needs a title and a note", () => {
  assert.deepEqual(draftProblems({ kind: "bug", title: "Pay does nothing", note: "I pressed Pay.", name: "", verdict: "" }), []);
  assert.deepEqual(draftProblems({ kind: "bug", title: "  ", note: "x", name: "", verdict: "" }), ["Give it a short title."]);
  assert.deepEqual(draftProblems({ kind: "missing", title: "EFT", note: " \n ", name: "", verdict: "" }), ["Say what is wrong or missing."]);
});

test("a proposal needs an answer, and its note is optional", () => {
  const base = { kind: "proposal" as const, title: "Decide: late requests", note: "", name: "" };
  assert.deepEqual(draftProblems({ ...base, verdict: "yes" }), []);
  assert.deepEqual(draftProblems({ ...base, verdict: "" }), ["Say whether the app should do this."]);
});

test("only a proposal carries an answer", () => {
  assert.equal(buildRecord({ kind: "proposal", title: "Decide: x", note: "", name: "", verdict: "no" }, context, null).verdict, "no");
  assert.equal(buildRecord({ kind: "bug", title: "Broken", note: "n", name: "", verdict: "yes" }, context, null).verdict, "");
});

test("a proposal's title and text come from the words around its tag", () => {
  const block = "Proposed Late requests can be added on a camp's behalf after the deadline. This demo leaves that out.";
  assert.equal(proposalText(block), "Late requests can be added on a camp's behalf after the deadline. This demo leaves that out.");
  assert.ok(proposalTitle(block).startsWith("Decide: Late requests can be added"));
  assert.ok(proposalTitle(block).length <= 90);
  assert.equal(proposalTitle("Proposed"), "Decide: a proposal in the demo");
});

test("clip and clipNote keep every string inside its limit", () => {
  assert.equal(clip("  a   b \n c ", 10), "a b c");
  assert.equal(clip("x".repeat(200), LIMITS.title).length, LIMITS.title);
  assert.ok(clip("x".repeat(200), LIMITS.title).endsWith("…"));
  assert.equal(clipNote("line one\r\nline two   \n", 100), "line one\nline two");
  assert.equal(clipNote("y".repeat(5000), LIMITS.note).length, LIMITS.note);
});

test("the record has exactly the fields firestore.rules accepts", () => {
  const r = buildRecord({ kind: "missing", title: "Coordinators need EFT", note: "Who paid by EFT?", name: "Kim van Zyl", verdict: "" }, context, null);
  assert.deepEqual(Object.keys(r).sort(), ["context", "kind", "name", "note", "screenshot", "status", "title", "verdict"]);
  assert.deepEqual(Object.keys(r.context).sort(), ["clock", "element", "moment", "page", "role", "theme", "userAgent", "viewport"]);
  assert.deepEqual(Object.keys(r.context.element!).sort(), ["label", "selector", "tag", "text"]);
  assert.equal(r.status, "new");
  assert.equal(r.screenshot, null);
});

test("an over-long context is clipped, not rejected", () => {
  const long = { ...context, page: "/" + "p".repeat(1000), userAgent: "u".repeat(1000), element: { ...context.element!, text: "t".repeat(1000) } };
  const r = buildRecord({ kind: "bug", title: "x".repeat(500), note: "n", name: "", verdict: "" }, long, null);
  assert.equal(r.context.page.length, LIMITS.page);
  assert.equal(r.context.userAgent.length, LIMITS.userAgent);
  assert.equal(r.context.element!.text.length, LIMITS.text);
  assert.equal(r.title.length, LIMITS.title);
});

test("feedback about the whole page has no element", () => {
  assert.equal(buildRecord({ kind: "bug", title: "Layout", note: "n", name: "", verdict: "" }, { ...context, element: null }, null).context.element, null);
});

test("the screenshot path matches storage.rules and belongs to the record", () => {
  assert.equal(screenshotPath("abc123", "image/png"), "feedback/abc123/screenshot.png");
  assert.equal(screenshotPath("abc123", "image/jpeg"), "feedback/abc123/screenshot.jpg");
  assert.equal(screenshotPath("abc123", "image/webp"), "feedback/abc123/screenshot.webp");
});

test("the selector stops at a stable id and uses nth-of-type between siblings", () => {
  const second = node("li");
  node("main", { id: "requests" }, [node("ul", {}, [node("li"), second])]);
  assert.equal(selectorFor(second), "#requests > ul > li:nth-of-type(2)");
});

test("the selector skips ids React generates", () => {
  for (const generated of [":r1:", "«r3»", "_r_5_"]) {
    const target = node("button");
    node("div", { id: generated }, [target]);
    assert.ok(!selectorFor(target).includes("#"), generated);
  }
});

test("the selector prefers a test id or an aria-label to a position", () => {
  const pay = node("button", { "aria-label": "Pay now" });
  node("section", {}, [node("button"), pay]);
  assert.equal(selectorFor(pay), 'button[aria-label="Pay now"]');
});

test("an input's contents are never captured, only its label", () => {
  const field = node("input", { "aria-label": "Phone number" });
  node("form", {}, [field]);
  const d = describeElement(field, "+27 00 000 0000");
  assert.equal(d.text, "");
  assert.equal(d.label, "Phone number");
  assert.equal(d.tag, "input");
});

test("other elements keep their visible text", () => {
  const b = node("button");
  node("div", {}, [b]);
  assert.equal(describeElement(b, "  Request   transport ").text, "Request transport");
});

test("the browser summary keeps the browser, its major version and the system, nothing else", () => {
  const chromeMac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.86 Safari/537.36";
  const edgeWin = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.70";
  const safariIos = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
  const firefoxLinux = "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
  const chromeAndroid = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.81 Mobile Safari/537.36";
  assert.equal(browserSummary(chromeMac), "Chrome 131 on macOS");
  assert.equal(browserSummary(edgeWin), "Edge 131 on Windows");
  assert.equal(browserSummary(safariIos), "Safari 18 on iOS");
  assert.equal(browserSummary(firefoxLinux), "Firefox 133 on Linux");
  assert.equal(browserSummary(chromeAndroid), "Chrome 131 on Android");
  assert.equal(browserSummary(""), "Another browser");
});

test("pictures are made smaller, never larger, and keep their shape", () => {
  assert.deepEqual(fitWithin(4032, 3024), { width: 1920, height: 1440 });
  assert.deepEqual(fitWithin(1080, 2400), { width: 864, height: 1920 });
  assert.deepEqual(fitWithin(800, 600), { width: 800, height: 600 });
});

test("a record id looks like a Firestore id and stays the same for the same bytes", () => {
  const bytes = (n: number) => Uint8Array.from({ length: n }, (_, i) => i * 7);
  const id = newRecordId(bytes);
  assert.match(id, /^[A-Za-z0-9]{20}$/);
  assert.equal(newRecordId(bytes), id);
});

test("the tag's label is removed even when the next word runs straight on", () => {
  assert.equal(proposalText("ProposedDrafted in the scope pack"), "Drafted in the scope pack");
});
