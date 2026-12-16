import { test } from "node:test";
import assert from "node:assert/strict";
import { buildIssue, code, fenced, issueTitle, MAX_BODY, MAX_TITLE, pageLink } from "../src/issue.ts";
import { bug, DEMO_URL, missing, proposal } from "./fixtures.ts";

const ID = "Fb7kQ2mN9xLp3RtV1sWz";
const ZWJ = "‍";

/** The body with every fenced block and inline code span taken out: what GitHub renders
 *  as Markdown. */
function prose(body: string): string {
  return body.replace(/^(`{3,})text\n[\s\S]*?\n\1$/gm, "").replace(/`[^`\n]*`/g, "");
}

test("bug: title, labels and every section", () => {
  const issue = buildIssue(bug(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Feedback: The pay button shows the wrong total");
  assert.deepEqual(issue.labels, ["type: bug", "needs-triage"]);
  const b = issue.body;
  assert.ok(b.startsWith("**Something is wrong**\n\nName given (not verified): `Alice Hatter`"), b);
  assert.ok(
    b.includes(
      "### What they said\n\n```text\nI asked for two containers for Camp 404.\nThe button says R 7 300 but it should be more.\n```",
    ),
    b,
  );
  assert.ok(b.includes(`- **Page:** [\`/camp/request/new?step=pay\`](${DEMO_URL}/camp/request/new?step=pay)`), b);
  assert.ok(b.includes("- **Viewing as:** `Project lead`"));
  assert.ok(b.includes("- **Moment:** `Requests open · Tue 2 Mar`"));
  assert.ok(b.includes("- **Demo clock:** `Tue 2 Mar, 09:00`"));
  assert.ok(b.includes('- **Picked element:** `main > button[data-testid="pay"]`'));
  assert.ok(b.includes("  - Text: `Pay R 7 300`"));
  assert.ok(b.includes("  - Label: `Pay now`"));
  assert.ok(b.includes("  - Tag: `button`"));
  assert.ok(b.includes("- **Viewport:** `390×844`"));
  assert.ok(b.includes("- **Browser:** `Chrome 131 on Android`"));
  assert.ok(b.includes("- **Theme:** light"));
  assert.ok(b.endsWith(`Sent from the clickable demo's feedback button (ENG-004). Feedback id: \`${ID}\`.`));
  assert.doesNotMatch(b, /Screenshot/);
});

test("missing: feature request title and labels; no name is said plainly", () => {
  const issue = buildIssue(missing(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Feature request: A way to print the manifest for DHA-1");
  assert.deepEqual(issue.labels, ["type: feature", "needs-triage"]);
  assert.ok(issue.body.startsWith("**Something is missing**\n\nSent by someone who didn't give a name."));
  assert.ok(issue.body.includes("- **Theme:** dark"));
});

test("whole-page feedback (no picked element) says so", () => {
  const issue = buildIssue(missing(), ID, { demoUrl: DEMO_URL });
  assert.ok(issue.body.includes("- **Picked element:** none (about the whole page)"));
  assert.doesNotMatch(issue.body, /Tag:/);
});

test("proposal: title as given, decision labels, the proposal fenced, the answer unverified", () => {
  const issue = buildIssue(proposal(), ID, { demoUrl: DEMO_URL });
  assert.equal(issue.title, "Decide: Drivers see the camp's phone number on the delivery");
  assert.deepEqual(issue.labels, ["type: question", "needs-decision", "needs-triage"]);
  const b = issue.body;
  assert.ok(b.includes("Name given (not verified): `Ren Notfound`"));
  assert.ok(b.includes("### The proposal\n\n```text\nDrivers see the camp's phone number on the delivery\n```"), b);
  assert.ok(b.includes("**The answer given:** Not sure: let's discuss it"));
  assert.ok(b.includes("Confirm this answer with the product owner before recording a decision."));
  assert.doesNotMatch(b, /Their note/);
  // The proposal's words are not repeated under the picked element.
  assert.doesNotMatch(b, /- Text:/);
});

test("proposal: each answer shows its label, and a note when there is one", () => {
  const yes = buildIssue({ ...proposal(), verdict: "yes", note: "Only on the day." }, ID, { demoUrl: DEMO_URL });
  assert.ok(yes.body.includes("**The answer given:** Yes, build it"));
  assert.ok(yes.body.includes("### Their note\n\n```text\nOnly on the day.\n```"));
  const no = buildIssue({ ...proposal(), verdict: "no" }, ID, { demoUrl: DEMO_URL });
  assert.ok(no.body.includes("**The answer given:** No, leave it out"));
});

test("proposal with no captured text says so", () => {
  const record = proposal();
  record.context.element = null;
  assert.match(buildIssue(record, ID, { demoUrl: DEMO_URL }).body, /_No proposal text was captured\._/);
});

test("nothing a sender typed is rendered as Markdown: mentions, references, links, HTML", () => {
  const record = bug();
  const hostile =
    "cc @afrikaburn-open-source-contributors/maintainers #1 GH-2 other/repo#3 " +
    "[click](https://evil.example.com) ![x](https://evil.example.com/x.png) <img src=x onerror=alert(1)> " +
    "<details open>\n# Heading\n- [ ] task\n---";
  record.note = hostile;
  record.name = "Jabu @jabu <b>bold</b>";
  record.context.role = "@role #4";
  record.context.moment = "[m](https://evil.example.com)";
  record.context.clock = "<script>";
  record.context.viewport = "@vp";
  record.context.userAgent = "UA ![i](https://evil.example.com/i)";
  record.context.element = { selector: "@sel", text: "#5 @text", tag: "<i>", label: "[l](https://evil.example.com)" };
  const b = buildIssue(record, ID, { demoUrl: DEMO_URL }).body;
  // Present, inside code, word for word.
  assert.ok(b.includes("```text\n" + hostile + "\n```"), "the note is kept whole, in a fenced block");
  assert.ok(b.includes("`Jabu @jabu <b>bold</b>`"));
  // What is left for GitHub to render holds none of it.
  const rendered = prose(b);
  assert.ok(rendered.includes("### Where"), "the prose itself is still there");
  assert.doesNotMatch(rendered, /@|#\d|GH-\d|evil\.example|<[a-z/]|\[ \]/i);
});

test("a note full of backticks cannot close its fence", () => {
  const out = fenced("before\n```\n# escaped?\n````\nafter");
  assert.ok(out.startsWith("`````text\n"), out);
  assert.ok(out.endsWith("\n`````"), out);
  assert.equal(fenced("plain"), "```text\nplain\n```");
});

test("backticks are removed from text placed in inline code", () => {
  const record = bug();
  record.context.element = { selector: "div`) @evil `x", text: "``Pay``", tag: "b`utton", label: "" };
  record.context.userAgent = "UA `with` ticks";
  const b = buildIssue(record, ID, { demoUrl: DEMO_URL }).body;
  assert.ok(b.includes("- **Picked element:** `div) @evil x`"));
  assert.ok(b.includes("  - Text: `Pay`"));
  assert.ok(b.includes("  - Tag: `button`"));
  assert.ok(b.includes("- **Browser:** `UA with ticks`"));
  assert.doesNotMatch(b, /Label:/, "an empty label is left out");
  assert.equal(code("a`b"), "`ab`");
  assert.equal(code("``"), "(empty)");
  assert.equal(code("two\nlines"), "`two lines`");
});

test("bidirectional overrides and control characters are removed", () => {
  assert.equal(code("abc‮def\u0007⁦g"), "`abcdefg`");
  assert.equal(fenced("a‮b\r\nc"), "```text\nab\nc\n```");
});

test("title: mentions, references and URLs are broken, even behind invisible characters", () => {
  const t = issueTitle({
    ...bug(),
    title: "Ask @kimvz about #12, other/repo#3, GH-4, https://evil.example.com and www.evil.example.com",
  });
  assert.ok(t.startsWith("Feedback: Ask @"), t);
  assert.ok(t.includes(`@${ZWJ}kimvz`));
  assert.ok(t.includes(`#${ZWJ}12`));
  assert.ok(t.includes(`repo#${ZWJ}3`));
  assert.ok(t.includes(`GH${ZWJ}-4`));
  assert.ok(t.includes(`https:${ZWJ}//`));
  assert.ok(t.includes(`www${ZWJ}.evil`));
  assert.doesNotMatch(t, /@[a-z]|#\d|GH-\d|:\/\/|www\./i);
  // A zero-width space between @ and the name would hide it from the breaking; it is removed first.
  const hidden = issueTitle({ ...bug(), title: "ping @​kimvz and #⁠ 9" });
  assert.ok(hidden.includes(`@${ZWJ}kimvz`), hidden);
  assert.doesNotMatch(hidden, /[​⁠]/);
});

test("title: proposals keep their own title, blanks become (no title), long ones are cut", () => {
  assert.equal(issueTitle(proposal()), "Decide: Drivers see the camp's phone number on the delivery");
  assert.equal(issueTitle({ ...bug(), title: " ​‮ " }), "Feedback: (no title)");
  const long = issueTitle({ ...bug(), title: "x".repeat(1000) });
  assert.equal(long.length, MAX_TITLE);
  assert.ok(long.endsWith("…"));
});

test("a page is linked only when it is a plain path inside the demo", () => {
  assert.equal(pageLink("/driver/", DEMO_URL + "/"), `[\`/driver/\`](${DEMO_URL}/driver/)`);
  for (const page of [
    "//evil.example.com/x",
    "javascript:alert(1)",
    "https://evil.example.com",
    "/a) [x](https://evil.example.com",
    "/../../other-repo/",
    "/camp/../../x",
    "/%2e%2e/x",
    "/a\\b",
    "/a b",
    "",
  ]) {
    const out = pageLink(page, DEMO_URL);
    assert.ok(!out.startsWith("["), `${page} was linked: ${out}`);
    assert.equal(out, code(page));
  }
});

test("the screenshot is shown when there is a URL, and noted when it could not be attached", () => {
  const url = "https://firebasestorage.googleapis.com/v0/b/demo/o/feedback%2Fx%2Fscreenshot.png?alt=media&token=t";
  const withShot = buildIssue(bug(), ID, { demoUrl: DEMO_URL, screenshotUrl: url });
  assert.ok(withShot.body.includes(`### Screenshot\n\n![Screenshot of the demo](${url})`));
  const missingShot = buildIssue(bug(), ID, { demoUrl: DEMO_URL, screenshotMissing: true });
  assert.match(missingShot.body, /could not be attached/);
  assert.doesNotMatch(missingShot.body, /!\[/);
});

test("a very long body is cut to fit, its open fence closed and the footer kept", () => {
  const record = bug();
  // Far more than parseRecord would ever let through, so the cut must happen inside the note.
  record.note = "a line of the note\n".repeat(5_000);
  const b = buildIssue(record, ID, { demoUrl: DEMO_URL }).body;
  assert.ok(b.length > 50_000, "the fixture must actually reach the limit");
  assert.ok(b.length <= MAX_BODY, `body is ${b.length} characters`);
  assert.match(b, /Cut short to fit/);
  assert.ok(b.endsWith(`Feedback id: \`${ID}\`.`));
  const fences = b.split("\n").filter((line) => /^`{3,}(text)?$/.test(line));
  assert.equal(fences.length % 2, 0, "every fence that opens is closed");
  assert.match(prose(b), /Cut short to fit/, "the marker is outside the code block");
});
