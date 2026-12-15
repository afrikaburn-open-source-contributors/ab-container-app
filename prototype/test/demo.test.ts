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
