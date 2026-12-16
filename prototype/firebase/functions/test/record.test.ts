import { test } from "node:test";
import assert from "node:assert/strict";
import { dayKey, downloadUrl, LIMITS, parseRecord, RecordError, screenshotPathFor, screenshotRecordId } from "../src/record.ts";
import { bug, missing, proposal } from "./fixtures.ts";

/** What Firestore hands the function: the record plus the fields the browser adds. */
function doc(record: object): Record<string, unknown> {
  return { ...structuredClone(record), status: "new", createdAt: { seconds: 1 } };
}

test("parseRecord: accepts each fixture as it is", () => {
  for (const r of [bug(), missing(), proposal()]) assert.deepEqual(parseRecord(doc(r)), r);
});

test("parseRecord: a missing or mistyped field is an error that names it", () => {
  const cases: Array<[Record<string, unknown>, RegExp]> = [
    [{ ...doc(bug()), title: undefined }, /title/],
    [{ ...doc(bug()), title: "   " }, /title is empty/],
    [{ ...doc(bug()), kind: "praise" }, /kind/],
    [{ ...doc(bug()), note: "" }, /note is empty/],
    [{ ...doc(bug()), note: 7 }, /note/],
    [{ ...doc(proposal()), verdict: "" }, /without an answer/],
    [{ ...doc(bug()), verdict: "maybe" }, /verdict/],
    [{ ...doc(bug()), context: null }, /context/],
    [{ ...doc(bug()), context: { ...bug().context, theme: "sepia" } }, /theme/],
    [{ ...doc(bug()), context: { ...bug().context, page: undefined } }, /context\.page/],
    [{ ...doc(bug()), context: { ...bug().context, element: { selector: "a" } } }, /context\.element\.text/],
    [{ ...doc(bug()), screenshot: 3 }, /screenshot/],
  ];
  for (const [data, pattern] of cases) assert.throws(() => parseRecord(data), (e: Error) => e instanceof RecordError && pattern.test(e.message));
  assert.throws(() => parseRecord(null), RecordError);
});

test("parseRecord: a proposal's note may be empty; a bug's verdict is dropped", () => {
  assert.equal(parseRecord(doc({ ...proposal(), note: "" })).note, "");
  assert.equal(parseRecord(doc({ ...bug(), verdict: "yes" })).verdict, "");
});

test("parseRecord: an over-long string is cut to its limit", () => {
  const r = parseRecord(doc({ ...bug(), note: "n".repeat(LIMITS.note + 50), title: "t".repeat(500) }));
  assert.equal(r.note.length, LIMITS.note);
  assert.equal(r.title.length, LIMITS.title);
});

test("screenshotPathFor: only this record's own screenshot path", () => {
  const id = "Fb7kQ2mN9xLp3RtV1sWz";
  for (const ext of ["png", "jpg", "webp"]) {
    assert.equal(screenshotPathFor(id, `feedback/${id}/screenshot.${ext}`), `feedback/${id}/screenshot.${ext}`);
  }
  assert.equal(screenshotPathFor(id, null), null);
  assert.equal(screenshotPathFor(id, `feedback/other/screenshot.png`), null);
  assert.equal(screenshotPathFor(id, `feedback/${id}/screenshot.gif`), null);
  assert.equal(screenshotPathFor(id, `feedback/${id}/../secret.png`), null);
  assert.equal(screenshotPathFor("../x", `feedback/../x/screenshot.png`), null);
});

test("downloadUrl: encodes the path into one segment", () => {
  assert.equal(
    downloadUrl("demo-project.firebasestorage.app", "feedback/abc/screenshot.png", "0b1e5c1e-0000-4000-8000-000000000000"),
    "https://firebasestorage.googleapis.com/v0/b/demo-project.firebasestorage.app/o/feedback%2Fabc%2Fscreenshot.png?alt=media&token=0b1e5c1e-0000-4000-8000-000000000000",
  );
});

test("dayKey counts days in South African time, not UTC", () => {
  assert.equal(dayKey(new Date("2027-03-02T21:59:59Z")), "2027-03-02");
  assert.equal(dayKey(new Date("2027-03-02T22:00:00Z")), "2027-03-03", "midnight in Johannesburg is 22:00 UTC");
  assert.equal(dayKey(new Date("2027-12-31T23:30:00Z")), "2028-01-01");
});

test("screenshotRecordId accepts only a feedback screenshot's own shape", () => {
  assert.equal(screenshotRecordId("feedback/Fb7kQ2mN9xLp3RtV1sWz/screenshot.webp"), "Fb7kQ2mN9xLp3RtV1sWz");
  for (const path of [
    "feedback/a/b/screenshot.png",
    "feedback//screenshot.png",
    "feedback/../x/screenshot.png",
    "feedback/a/screenshot.png.exe",
    "feedback/a/screenshot.PNG",
    "other/a/screenshot.png",
    `feedback/${"a".repeat(129)}/screenshot.png`,
  ]) {
    assert.equal(screenshotRecordId(path), null, path);
  }
});
