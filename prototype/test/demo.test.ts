import { test } from "node:test";
import assert from "node:assert/strict";
import { linePrice, cardFee } from "../src/lib/price.ts";
import { rand } from "../src/lib/format.ts";
import { reducer } from "../src/lib/reducer.ts";
import { buildScenario, SCENARIOS } from "../src/lib/scenarios.ts";
import { paymentStatus, requestFor, usedUnits } from "../src/lib/model.ts";

test("prices match the worked example in the scope pack", () => {
  const a = linePrice(6, "quagga", "quagga").total;
  const b = linePrice(12, "danis", "danis").total;
  assert.equal(rand(a), "R 7 300");
  assert.equal(rand(b), "R 19 900");
  assert.equal(rand(a + b), "R 27 200");
  assert.equal(rand(a + b + cardFee(a + b)), "R 28 124.80");
});

test("every preset builds", () => {
  for (const sc of SCENARIOS) {
    const s = buildScenario(sc.id);
    assert.equal(s.scenario, sc.id);
  }
});

test("auto-assign never goes over capacity and offers Camp 404's workshop another slot", () => {
  const s = buildScenario("offered");
  for (const slot of s.slots) assert.ok(usedUnits(s, slot.id) <= slot.capacity, slot.id);
  const fof2 = requestFor(s, "FOF-2")!;
  assert.equal(fof2.line.slotState, "offered");
  assert.notEqual(fof2.line.slotId, "tue-0930");
  assert.equal(requestFor(s, "FOF-1")!.line.slotState, "confirmed");
});

test("auto-assign gives the same result every time", () => {
  const a = buildScenario("offered");
  const b = buildScenario("offered");
  const slots = (x: typeof a) => x.requests.flatMap((r) => r.lines.map((l) => `${l.code}:${l.slotId}`)).join(",");
  assert.equal(slots(a), slots(b));
});

test("unpaid containers stay off the delivery runs", () => {
  const s = buildScenario("build_week");
  const onRuns = s.runs.filter((r) => r.kind === "delivery").flatMap((r) => r.codes);
  const ldi = s.requests.find((r) => r.campId === "long-drop-inn")!;
  assert.equal(paymentStatus(ldi), "unpaid");
  for (const l of ldi.lines) assert.ok(!onRuns.includes(l.code));
  assert.ok(onRuns.includes("FOF-1") && onRuns.includes("FOF-2"));
  assert.equal(requestFor(s, "FOF-2")!.line.stage, "at_quagga");
});

test("a ready signal waits on the phone until it reaches wifi", () => {
  let s = buildScenario("build_week");
  s = reducer(s, { type: "CP_READY", campId: "camp-404" });
  assert.equal(s.ready["camp-404"], undefined);
  assert.equal(s.devices.cp.queue.length, 1);
  s = reducer(s, { type: "DEVICE_ONLINE", device: "cp", online: true });
  assert.ok(s.ready["camp-404"]);
  assert.equal(s.devices.cp.queue.length, 0);
});

test("a driver step that disagrees with an override raises a sync conflict", () => {
  let s = buildScenario("build_week");
  s = reducer(s, { type: "DEVICE_ONLINE", device: "driver", online: false });
  const runId = s.runs.find((r) => r.codes.includes("FOF-1") && r.kind === "delivery")!.id;
  s = reducer(s, { type: "DRIVER_STAGE", runId, code: "FOF-1", stage: "to_site" });
  s = reducer(s, { type: "OVERRIDE_STAGE", code: "FOF-1", stage: "delivered", reason: "Confirmed by radio" });
  s = reducer(s, { type: "DEVICE_ONLINE", device: "driver", online: true });
  assert.equal(requestFor(s, "FOF-1")!.line.stage, "delivered");
  assert.ok(s.issues.some((i) => i.type === "Sync conflict" && i.code === "FOF-1"));
});

test("a request can't be submitted for a camp whose registration isn't approved", () => {
  let s = buildScenario("requests_open");
  s = reducer(s, { type: "DRAFT_START", campId: "vuurvlieg" });
  s = reducer(s, { type: "SUBMIT_REQUEST", pay: "later" });
  assert.equal(s.requests.filter((r) => r.campId === "vuurvlieg").length, 0);
});

test("a coordinator can't move a container into a slot without room", () => {
  const a = reducer(buildScenario("assignment"), { type: "AUTO_ASSIGN" });
  assert.equal(usedUnits(a, "tue-0930"), 7);
  const before = requestFor(a, "FOF-2")!.line.slotId;
  const b = reducer(a, { type: "MOVE_LINE", code: "FOF-2", slotId: "tue-0930" });
  assert.equal(requestFor(b, "FOF-2")!.line.slotId, before);
  const c = reducer(a, { type: "MOVE_LINE", code: "FOF-2", slotId: "wed-0800" });
  assert.equal(requestFor(c, "FOF-2")!.line.slotId, "wed-0800");
  assert.equal(requestFor(c, "FOF-2")!.line.pinned, true);
});

const play = (s: ReturnType<typeof buildScenario>, ...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, s);

test("a change request moves the container only if the new slot has room", () => {
  let s = buildScenario("build_week");
  const ref = "FOF-27-1";
  s = play(s, { type: "REQUEST_CHANGE", ref, change: { slot: "wed-0800", note: "Crew arrives late" } });
  assert.equal(s.requests.find((r) => r.ref === ref)!.change!.status, "open");
  s = play(s, { type: "DECIDE_CHANGE", ref, decision: "approve", reason: "" });
  const req = s.requests.find((r) => r.ref === ref)!;
  assert.equal(req.change!.status, "approved");
  assert.ok(req.lines.every((l) => l.slotId === "wed-0800" && l.slotState === "confirmed"));
  for (const slot of s.slots) assert.ok(usedUnits(s, slot.id) <= slot.capacity);
});

test("rescheduling a whole slot moves every container and emails each camp", () => {
  let s = buildScenario("build_week");
  const before = s.emails.length;
  s = play(s, { type: "RESCHEDULE_SLOT", fromSlotId: "tue-0930", toSlotId: "thu-0800", reason: "Wind on the road" });
  const moved = s.requests.flatMap((r) => r.lines).filter((l) => l.slotState === "confirmed" && l.slotId === "tue-0930");
  assert.equal(moved.length, 0);
  assert.ok(s.emails.length > before);
  assert.ok(s.runs.every((r) => r.kind !== "delivery" || r.codes.length > 0));
});

test("collection runs pick up packed containers, Quagga first, and closing the year counts the years", () => {
  let s = buildScenario("post_event");
  const codes = s.requests.flatMap((r) => r.lines).filter((l) => l.stage === "awaiting_collection").map((l) => l.code);
  s = play(s, { type: "DEVICE_ONLINE", device: "lead", online: true }, ...codes.map((code) => ({ type: "LEAD_PACKED" as const, code, locked: true })), { type: "CREATE_COLLECTION_RUN" });
  const run = s.runs.find((r) => r.kind === "collection")!;
  assert.deepEqual([...run.codes].sort(), [...codes].sort());
  const rank = { quagga: 0, danis: 1, capetown: 2 };
  const order = run.codes.map((c) => rank[requestFor(s, c)!.line.postStorage]);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  const years = s.containers.find((c) => c.code === codes[0])!.yearsActive;
  s = play(s, ...codes.map((code) => ({ type: "OVERRIDE_STAGE" as const, code, stage: "returned" as const, reason: "Back at the yard" })), { type: "CLOSE_YEAR" });
  assert.equal(s.phase, "closed");
  assert.equal(s.containers.find((c) => c.code === codes[0])!.yearsActive, years + 1);
});

test("recording a payment puts an unpaid container back on its delivery run", () => {
  let s = buildScenario("build_week");
  const ldi = s.requests.find((r) => r.campId === "long-drop-inn")!;
  assert.equal(paymentStatus(ldi), "unpaid");
  const onRun = (st: typeof s) => st.runs.some((r) => r.codes.includes("LDI-1"));
  assert.equal(onRun(s), false);
  s = play(s, { type: "RECORD_PAYMENT", ref: ldi.ref, kind: "payment", amount: 10_000_000, method: "EFT", reference: ldi.ref, date: "Mon 26 Apr" });
  assert.equal(onRun(s), true);
});
