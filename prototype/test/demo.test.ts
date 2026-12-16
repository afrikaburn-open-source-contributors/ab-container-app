import { test } from "node:test";
import assert from "node:assert/strict";
import { linePrice, cardFee, LEG, STORAGE_YEAR } from "../src/lib/price.ts";
import { rand } from "../src/lib/format.ts";
import { placePopover } from "../src/lib/popover.ts";
import { CONVOY_UNITS, nextDay, reducer } from "../src/lib/reducer.ts";
import { buildScenario, SCENARIOS } from "../src/lib/scenarios.ts";
import { allowedPostStorage, defaultPostStorage, isPaid, payable, paymentStatus, requestFor, usedUnits } from "../src/lib/model.ts";

test("prices match the worked example in the scope pack", () => {
  const a = linePrice(6, "quagga", "quagga").total;
  const b = linePrice(12, "danis", "danis").total;
  assert.equal(rand(a), "R 7 300");
  assert.equal(rand(b), "R 19 900");
  assert.equal(rand(a + b), "R 27 200");
  assert.equal(rand(a + b + cardFee(a + b)), "R 28 124.80");
});

test("every leg and storage price matches the 2026 price list", () => {
  // scope/migration/base44-schema.md §Pricing, in rand
  const legs = { quagga: [3_000, 4_000], danis: [4_000, 7_000], capetown: [16_000, 20_000] } as const;
  for (const [where, [six, twelve]] of Object.entries(legs)) {
    assert.equal(LEG[where as keyof typeof LEG][6], six * 100, `${where} 6 m`);
    assert.equal(LEG[where as keyof typeof LEG][12], twelve * 100, `${where} 12 m`);
  }
  assert.deepEqual(STORAGE_YEAR.danis, { 6: 300_000, 12: 420_000 });
  assert.deepEqual(STORAGE_YEAR.quagga, { 6: 0, 12: 0 });
});

test("every preset builds", () => {
  for (const sc of SCENARIOS) {
    const s = buildScenario(sc.id);
    assert.equal(s.scenario, sc.id);
  }
});

test("auto-assign never goes over capacity and offers Camp 404 another slot for both containers together", () => {
  const s = buildScenario("offered");
  for (const slot of s.slots) assert.ok(usedUnits(s, slot.id) <= slot.capacity, slot.id);
  const fof1 = requestFor(s, "FOF-1")!.line;
  const fof2 = requestFor(s, "FOF-2")!.line;
  assert.equal(fof2.slotState, "offered");
  assert.equal(fof1.slotState, "offered");
  assert.notEqual(fof2.slotId, "tue-0930");
  // 05 §5.4 rule 3: the nearest slot that takes the whole request, the same day first.
  assert.equal(fof1.slotId, fof2.slotId);
  assert.equal(fof1.slotId, "tue-0800");
});

test("auto-assign gives the same result twice", () => {
  const a = reducer(buildScenario("assignment"), { type: "AUTO_ASSIGN" });
  const b = reducer(a, { type: "AUTO_ASSIGN" });
  const slots = (x: typeof a) => x.requests.flatMap((r) => r.lines.map((l) => `${l.code}@${l.slotId}`)).join(" ");
  assert.equal(slots(a), slots(b));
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
  assert.equal(usedUnits(a, "tue-0930"), 6);
  // The 12 m workshop (2 units) fills the slot to 8 of 8.
  const b = reducer(a, { type: "MOVE_LINE", code: "FOF-2", slotId: "tue-0930" });
  assert.equal(requestFor(b, "FOF-2")!.line.slotId, "tue-0930");
  assert.equal(requestFor(b, "FOF-2")!.line.pinned, true);
  assert.equal(usedUnits(b, "tue-0930"), 8);
  // Then there is no room for the 6 m container.
  const before = requestFor(b, "FOF-1")!.line.slotId;
  const c = reducer(b, { type: "MOVE_LINE", code: "FOF-1", slotId: "tue-0930" });
  assert.equal(requestFor(c, "FOF-1")!.line.slotId, before);
});

const play = (s: ReturnType<typeof buildScenario>, ...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, s);

test("a change request moves the container only if the new slot has room", () => {
  let s = buildScenario("build_week");
  const ref = "FOF-CT-2027";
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
  s = play(s, ...codes.map((code) => ({ type: "LEAD_PACKED" as const, code, locked: true })), { type: "CREATE_COLLECTION_RUN" });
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

test("no delivery run carries more than its convoy's units", () => {
  for (const id of ["build_week", "post_event"]) {
    const s = buildScenario(id);
    for (const r of s.runs.filter((x) => x.kind === "delivery")) {
      const load = r.codes.reduce((n, c) => n + (s.containers.find((x) => x.code === c)!.size === 12 ? 2 : 1), 0);
      assert.ok(load <= CONVOY_UNITS, `${id} ${r.id} carries ${load}`);
    }
  }
});

test("an approved change in build week moves the containers to the new slot's run", () => {
  let s = buildScenario("build_week");
  const ref = "FOF-CT-2027";
  s = play(s, { type: "REQUEST_CHANGE", ref, change: { slot: "wed-0800", note: "Crew arrives late" } },
    { type: "DECIDE_CHANGE", ref, decision: "approve", reason: "" });
  for (const code of ["FOF-1", "FOF-2"]) {
    const on = s.runs.filter((r) => r.kind === "delivery" && r.codes.includes(code));
    assert.equal(on.length, 1, code);
    assert.equal(on[0].slotId, "wed-0800", code);
  }
});

test("only a container in good standing can stay at Quagga after the event (decision 016)", () => {
  assert.equal(defaultPostStorage({ storage: "quagga", goodStanding: false }), "danis");
  assert.equal(defaultPostStorage({ storage: "quagga", goodStanding: true }), "quagga");
  assert.equal(allowedPostStorage({ storage: "quagga", goodStanding: false }, "quagga"), "danis");
  assert.equal(allowedPostStorage({ storage: "danis", goodStanding: false }, "capetown"), "capetown");
});

test("a refund on a part payment doesn't make a request paid (decision 009)", () => {
  let s = buildScenario("build_week");
  const ldi = s.requests.find((r) => r.campId === "long-drop-inn")!;
  const half = Math.round(payable(ldi) / 2);
  s = play(s, { type: "RECORD_PAYMENT", ref: ldi.ref, kind: "payment", amount: half, method: "EFT", reference: ldi.ref, date: "Mon 26 Apr" },
    { type: "RECORD_PAYMENT", ref: ldi.ref, kind: "refund", amount: 1_000, method: "EFT", reference: ldi.ref, date: "Mon 26 Apr" });
  const req = s.requests.find((r) => r.ref === ldi.ref)!;
  assert.equal(isPaid(req), false);
  assert.equal(s.runs.some((r) => r.codes.includes("LDI-1")), false);
});

test("the project lead marks a container packed straight away, with no offline queue (OFFLINE-001)", () => {
  let s = buildScenario("post_event");
  const code = s.requests.flatMap((r) => r.lines).find((l) => l.stage === "awaiting_collection")!.code;
  s = play(s, { type: "LEAD_PACKED", code, locked: true });
  assert.ok(s.containers.find((c) => c.code === code)!.packed);
  assert.equal(s.devices.lead.queue.length, 0);
});

test("the demo clock moves to the next day past midnight", () => {
  assert.equal(nextDay("Tue 27 Apr", 2027), "Wed 28 Apr");
  assert.equal(nextDay("Fri 30 Apr", 2027), "Sat 1 May");
  assert.equal(nextDay("not a day", 2027), "not a day");
});

test("a question popover stays inside the window", () => {
  const view = { width: 400, height: 800 };
  const pop = { width: 320, height: 200 };
  // A tag near the right edge: the popover moves left to fit.
  assert.deepEqual(placePopover({ left: 360, top: 100, bottom: 120 }, pop, view), { left: 72, top: 124 });
  // A tag near the bottom: the popover opens above it.
  assert.deepEqual(placePopover({ left: 10, top: 700, bottom: 720 }, pop, view), { left: 10, top: 496 });
  // A tag at the left edge keeps a margin.
  assert.equal(placePopover({ left: 0, top: 100, bottom: 120 }, pop, view).left, 8);
});
