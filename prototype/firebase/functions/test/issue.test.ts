import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIssue, code, inline, MAX_BODY, quote } from "../src/issue.ts";
import { bug, DEMO_URL, missing, proposal } from "./fixtures.ts";

const ID = "Fb7kQ2mN9xLp3RtV1sWz";
const ZWJ = "‍";

test("bug: title, labels and every section", () => {
  const issue = buildIssue(bug(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Feedback: The pay button shows the wrong total");
  assert.deepEqual(issue.labels, ["type: bug", "needs-triage"]);
  const b = issue.body;
  assert.match(b, /\*\*Something is wrong\*\*, sent by \*\*Alice Hatter\*\*/);
  assert.match(b, /^> I asked for two containers for Camp 404\.$/m);
  assert.match(b, /^> The button says R 7 300 but it should be more\.$/m);
  assert.match(b, /### Where/);
  assert.ok(b.includes(`- **Page:** [\`/camp/request/new?step=pay\`](${DEMO_URL}/camp/request/new?step=pay)`), b);
  assert.match(b, /\*\*Viewing as:\*\* Project lead/);
  assert.match(b, /\*\*Moment:\*\* Requests open · Tue 2 Mar/);
  assert.match(b, /\*\*Demo clock:\*\* Tue 2 Mar, 09:00/);
  assert.ok(b.includes('**Picked element:** `main > button[data-testid="pay"]`'));
  assert.ok(b.includes("Text: `Pay R 7 300`"));
  assert.ok(b.includes("Label: `Pay now`"));
  assert.ok(b.includes("Tag: `button`"));
  assert.ok(b.includes("**Viewport:** `390×844`"));
  assert.ok(b.includes("**Browser:** `Mozilla/5.0 (test phone)`"));
  assert.match(b, /\*\*Theme:\*\* light/);
  assert.ok(b.endsWith(`Sent from the clickable demo's feedback button (ENG-004). Feedback id: \`${ID}\`.`));
  assert.doesNotMatch(b, /Screenshot/);
});

test("missing: feature request title and labels; no name means a product owner", () => {
  const issue = buildIssue(missing(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Feature request: A way to print the manifest for DHA-1");
  assert.deepEqual(issue.labels, ["type: feature", "needs-triage"]);
  assert.match(issue.body, /\*\*Something is missing\*\*, sent by \*\*a product owner\*\*/);
  assert.match(issue.body, /\*\*Theme:\*\* dark/);
});

test("whole-page feedback (no picked element) says so", () => {
  const issue = buildIssue(missing(), ID, { demoUrl: DEMO_URL });
  assert.match(issue.body, /\*\*Picked element:\*\* none \(about the whole page\)/);
  assert.doesNotMatch(issue.body, /Tag:/);
});

test("proposal: title as given, decision labels, the answer and the proposal quoted", () => {
  const issue = buildIssue(proposal(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Decide: Drivers see the camp's phone number on the delivery");
  assert.deepEqual(issue.labels, ["needs-decision", "needs-triage"]);
  assert.match(issue.body, /answered by \*\*Ren Notfound\*\*/);
  assert.match(issue.body, /### The proposal\n\n> Drivers see the camp's phone number on the delivery/);
  assert.match(issue.body, /\*\*The product owner's answer:\*\* Not sure: let's discuss it/);
  assert.doesNotMatch(issue.body, /Their note/);
});

test("proposal: each answer shows its label, and a note when there is one", () => {
  const yes = buildIssue({ ...proposal(), verdict: "yes", note: "Only on the day." }, ID, { demoUrl: DEMO_URL });
  assert.match(yes.body, /answer:\*\* Yes, build it/);
  assert.match(yes.body, /### Their note\n\n> Only on the day\./);
  const no = buildIssue({ ...proposal(), verdict: "no" }, ID, { demoUrl: DEMO_URL });
  assert.match(no.body, /answer:\*\* No, leave it out/);
});

test("@-mentions are broken in the title, name, note and context", () => {
  const record = bug();
  record.title = "Ask @kimvz about this";
  record.name = "Jabu @jabu";
  record.note = "cc @afrikaburn-open-source-contributors/maintainers and jabu@example.com";
  record.context.role = "@role";
  const issue = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(issue.title.includes(`@${ZWJ}kimvz`), "the mention text is still there, broken");
  assert.doesNotMatch(issue.title, /@kimvz/);
  assert.ok(issue.body.includes(`Jabu @${ZWJ}jabu`));
  assert.ok(issue.body.includes(`cc @${ZWJ}afrikaburn-open-source-contributors/maintainers`));
  assert.ok(issue.body.includes(`@${ZWJ}role`));
  // Outside code spans, no @ is followed directly by a name.
  const prose = issue.body.replace(/`[^`]*`/g, "");
  assert.doesNotMatch(prose, /@[A-Za-z0-9]/);
});

test("HTML is escaped, not rendered", () => {
  const record = bug();
  record.note = '<img src=x onerror="alert(1)"> & <details open>';
  record.name = "<b>Alice</b>";
  const issue = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(issue.body.includes("&lt;img src=x onerror=\"alert(1)\"&gt; &amp; &lt;details open&gt;"));
  assert.ok(issue.body.includes("&lt;b&gt;Alice&lt;/b&gt;"));
  const prose = issue.body.replace(/`[^`]*`/g, "");
  assert.doesNotMatch(prose, /<[a-z/]/i);
});

test("backticks are stripped from text placed in inline code", () => {
  const record = bug();
  record.context.element = { selector: "div`) @evil `x", text: "``Pay``", tag: "b`utton", label: "" };
  record.context.userAgent = "UA `with` ticks";
  const issue = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(issue.body.includes("**Picked element:** `div) @evil x`"));
  assert.ok(issue.body.includes("Text: `Pay`"));
  assert.ok(issue.body.includes("Tag: `button`"));
  assert.ok(issue.body.includes("**Browser:** `UA with ticks`"));
  assert.equal(code("a`b"), "`ab`");
  assert.equal(code("``"), "(empty)");
});

test("every line of the note is quoted, so it cannot start its own heading or list", () => {
  const record = bug();
  record.note = "first\n\n# Not a heading\n- not a list\n---";
  const issue = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(issue.body.includes("> first\n>\n> # Not a heading\n> - not a list\n> ---"));
  assert.equal(quote("a\r\nb"), "> a\n> b");
});

test("bidirectional overrides and control characters are removed", () => {
  assert.equal(inline("abc‮def\u0007"), "abcdef");
});

test("a page that is not a plain path is shown, not linked", () => {
  const record = bug();
  record.context.page = "//evil.example.com/x";
  const a = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(a.body.includes("- **Page:** `//evil.example.com/x`"));
  assert.doesNotMatch(a.body, /\]\(https:\/\/evil/);
  record.context.page = "javascript:alert(1)";
  const b = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(b.body.includes("- **Page:** `javascript:alert(1)`"));
  record.context.page = "/a) [x](https://evil.example.com";
  const c = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(c.body.includes("- **Page:** `/a) [x](https://evil.example.com`"), "shown inert, in code");
});

test("the screenshot is shown when there is a URL, and noted when it could not be attached", () => {
  const url = "https://firebasestorage.googleapis.com/v0/b/demo.appspot.com/o/feedback%2Fx%2Fscreenshot.png?alt=media&token=t";
  const withShot = buildIssue(bug(), ID, { demoUrl: DEMO_URL, screenshotUrl: url });
  assert.ok(withShot.body.includes(`### Screenshot\n\n![Screenshot of the demo](${url})`));
  const missingShot = buildIssue(bug(), ID, { demoUrl: DEMO_URL, screenshotMissing: true });
  assert.match(missingShot.body, /could not be attached/);
});

test("a very long record is cut to fit, keeping the footer", () => {
  const record = bug();
  record.note = "<&>".repeat(40_000); // escapes to 13 characters per 3, far past the limit
  const issue = buildIssue(record, ID, { demoUrl: DEMO_URL });
  assert.ok(issue.body.length > 50_000, "the fixture must actually reach the limit");
  assert.ok(issue.body.length <= MAX_BODY, `body is ${issue.body.length} characters`);
  assert.match(issue.body, /Cut short to fit/);
  assert.ok(issue.body.endsWith(`Feedback id: \`${ID}\`.`));
  const longTitle = buildIssue({ ...bug(), title: "x".repeat(1000) }, ID, { demoUrl: DEMO_URL });
  assert.ok(longTitle.title.length <= 256);
});
