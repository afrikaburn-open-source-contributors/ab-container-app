/* Every change the demo can make, in one place. Actions copy the state and change the copy.
   Nothing here talks to a server: the "server" is this state, and the phones on site keep their own
   queue until they reach the gate or the wifi box (06 §6.1). */

import { hhmm, rand, stamp, STORAGE_NAMES, STORAGE_SHORT } from "./format.ts";
import {
  getCamp, getContainer, getRequest, getSlot, isPaid, leadEmails, payable, paymentStatus, priorityWeight,
  requestFor, slotLabel, slotShort, units, usedUnits, weekMinutes,
} from "./model.ts";
import { cardFee, linePrice } from "./price.ts";
import { DAYS, PEOPLE } from "./seed.ts";
import type {
  ChangeRequest, CollectionPerson, DeviceId, Issue, Line, PaymentMode, Proof, QueuedAction, Size, Stage,
  State, StorageId, TransportRequest, WizardDraft,
} from "./types.ts";

export type Action =
  | { type: "REPLACE"; state: State }
  | { type: "SET_AUTH"; auth: State["demo"]["auth"] }
  | { type: "SET_THEME"; theme: State["demo"]["theme"] }
  | { type: "SET_CLOCK"; day: string; minutes: number }
  | { type: "ADVANCE"; minutes: number }
  | { type: "SET_ACTIVE_CAMP"; campId: string }
  // Project lead
  | { type: "REGISTER_CONTAINER"; campId: string; code: string; name: string; size: Size; storage: StorageId; photos: string[] }
  | { type: "EDIT_CONTAINER"; code: string; name: string; photos: string[] }
  | { type: "CONFIRM_YEAR"; campId: string; codes: string[] }
  | { type: "APPLY_STANDING"; code: string; note: string }
  | { type: "NOT_OURS"; code: string; reason: string; detail: string }
  | { type: "INVITE_MEMBER"; campId: string; email: string; name: string; role: "lead" | "alternate" }
  | { type: "REMOVE_MEMBER"; campId: string; email: string }
  | { type: "HAND_OVER_LEAD"; campId: string; email: string }
  | { type: "DRAFT_START"; campId: string }
  | { type: "DRAFT_UPDATE"; patch: Partial<WizardDraft> }
  | { type: "DRAFT_DISCARD" }
  | { type: "SUBMIT_REQUEST"; pay: "paid" | "later" }
  | { type: "PAY_REQUEST"; ref: string }
  | { type: "WITHDRAW_REQUEST"; ref: string }
  | { type: "ACCEPT_OFFER"; ref: string }
  | { type: "REQUEST_CHANGE"; ref: string; change: Omit<ChangeRequest, "sentAt" | "status"> }
  | { type: "CLAIM_CAMP"; campId: string; runsIt: boolean; newContact?: string; displayName?: string }
  | { type: "CLAIM_CONTAINER"; code: string }
  // Coordinator
  | { type: "SAVE_PRICES" }
  | { type: "SET_PAYMENT_MODE"; mode: PaymentMode }
  | { type: "SET_CONTENTS_REQUIRED"; required: boolean }
  | { type: "INVITE_DRIVER"; email: string; convoy: string }
  | { type: "SET_DRIVER_ACCOUNT"; id: string; account: "active" | "invited" | "inactive" }
  | { type: "OPEN_REQUESTS" }
  | { type: "FLAG_LINE"; code: string; reason: string; note: string; notify: boolean }
  | { type: "CLEAR_FLAG"; code: string }
  | { type: "RECORD_PAYMENT"; ref: string; kind: "payment" | "refund"; amount: number; method: string; reference: string; date: string }
  | { type: "CLOSE_REQUESTS" }
  | { type: "TOGGLE_HOLD"; code: string }
  | { type: "AUTO_ASSIGN" }
  | { type: "MOVE_LINE"; code: string; slotId: string | null }
  | { type: "CONFIRM_NOTIFY"; message: string }
  | { type: "DECIDE_CHANGE"; ref: string; decision: "approve" | "deny" | "offer"; slotId?: string; reason: string }
  | { type: "PLACE_BY_HAND"; code: string; slotId: string }
  | { type: "START_OPERATIONS" }
  | { type: "MARK_READY_BY_HAND"; campId: string }
  | { type: "SEND_READY_REMINDER"; campId: string }
  | { type: "OVERRIDE_STAGE"; code: string; stage: Stage; reason: string }
  | { type: "SET_ISSUE_STATUS"; id: string; status: Issue["status"]; note?: string }
  | { type: "RETURN_TO_QUAGGA"; issueId: string }
  | { type: "RESCHEDULE_LINE"; code: string; slotId: string; reason: string }
  | { type: "RESCHEDULE_SLOT"; fromSlotId: string; toSlotId: string; reason: string }
  | { type: "END_EVENT" }
  | { type: "CREATE_COLLECTION_RUN" }
  | { type: "CLOSE_YEAR" }
  | { type: "VERIFY_CONTAINER"; code: string; ok: boolean; note: string }
  | { type: "DECIDE_STANDING"; code: string; approve: boolean; note: string }
  | { type: "RESOLVE_NOT_OURS"; code: string }
  | { type: "SEND_MESSAGE"; campIds: string[]; subject: string; body: string }
  | { type: "MIGRATION_STEP"; step: State["migration"]["step"] }
  | { type: "SEND_CLAIM_EMAILS" }
  // Phones on site
  | { type: "DEVICE_ONLINE"; device: DeviceId; online: boolean }
  | { type: "DEVICE_SAVE"; device: DeviceId }
  | { type: "CP_READY"; campId: string }
  | { type: "CP_PROBLEM"; code: string; problem: string; note: string }
  | { type: "DRIVER_STAGE"; runId: string; code: string; stage: Stage; proof?: Omit<Proof, "deviceTime" | "syncedAt"> }
  | { type: "DRIVER_ISSUE"; runId: string; code: string; issue: string; note: string; backToQuagga: boolean }
  | { type: "LEAD_PACKED"; code: string; locked: boolean };

/* ---------- small helpers ---------- */

const now = (s: State): string => stamp(s.clock);

function tick(s: State, minutes: number): void {
  s.clock.minutes += minutes;
}

function log(s: State, who: string, what: string): void {
  s.log.unshift({ at: now(s), who, what });
}

function email(s: State, code: string, to: string[] | string, subject: string, body: string): void {
  const list = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!list.length) return;
  s.emails.unshift({ id: s.seq++, code, to: [...new Set(list)].join(", "), subject, body, at: now(s) });
}

function leads(s: State, campId: string): string[] {
  return leadEmails(getCamp(s, campId));
}

function findLine(s: State, code: string): { req: TransportRequest; line: Line } | undefined {
  return requestFor(s, code);
}

function requestRefFor(s: State, campId: string, firstCode: string): string {
  const prefix = firstCode.split("-")[0];
  const n = s.requests.filter((r) => r.campId === campId).length + 1;
  return `${prefix}-27-${n}`;
}

function issue(s: State, partial: Omit<Issue, "id">): void {
  s.issues.unshift({ id: `iss-${s.seq++}`, ...partial });
}

/** Stage the camp sees after the event leg is done: where it went. */
function returnContainer(s: State, code: string, line: Line): void {
  const c = getContainer(s, code);
  if (!c) return;
  const slot = getSlot(s, line.slotId);
  c.storage = line.postStorage;
  c.packed = undefined;
  c.history.unshift({ year: s.edition.year, slot: slot ? slotShort(slot) : "–", returnedTo: STORAGE_SHORT[line.postStorage] });
}

/* ---------- applying what a phone sends ---------- */

function applyQueued(s: State, a: QueuedAction, syncedAt: string): void {
  switch (a.kind) {
    case "ready": {
      s.ready[a.campId] = { at: a.deviceTime, syncedAt };
      return;
    }
    case "problem": {
      const found = findLine(s, a.code);
      issue(s, { type: a.type, code: a.code, raisedBy: "Collection person", time: a.deviceTime, syncedAt, status: "open", note: a.note });
      if (found) email(s, "N20", leads(s, found.req.campId), `Issue on ${a.code}`, `Your collection person reported: ${a.type}. ${a.note} AB is on it.`);
      return;
    }
    case "packed": {
      const c = getContainer(s, a.code);
      if (c) c.packed = { at: a.deviceTime, synced: true };
      return;
    }
    case "issue": {
      const found = findLine(s, a.code);
      issue(s, { type: a.type, code: a.code, raisedBy: "Driver", time: a.deviceTime, syncedAt, status: "open", note: a.note });
      if (found) {
        if (a.backToQuagga) {
          found.line.stage = "at_quagga";
          found.line.stageAt = a.deviceTime;
          found.line.stageSyncedAt = syncedAt;
        }
        email(s, "N20", leads(s, found.req.campId), `Issue on ${a.code}`, `The driver reported: ${a.type}. ${a.note}${a.backToQuagga ? " The container went back to Quaggafontein and AB will reschedule it." : ""}`);
      }
      return;
    }
    case "stage": {
      const found = findLine(s, a.code);
      if (!found) return;
      const { req, line } = found;
      if (line.override && line.override.stage !== a.stage && stageOrder(a.stage) <= stageOrder(line.override.stage)) {
        // The driver's queued step disagrees with what the coordinator already set by hand.
        issue(s, {
          type: "Sync conflict", code: a.code, raisedBy: "System", time: a.deviceTime, syncedAt, status: "open",
          note: `Driver sent "${a.stage.replace(/_/g, " ")}" at ${a.deviceTime.split(", ")[1]}, after the coordinator set "${line.override.stage.replace(/_/g, " ")}". The coordinator's stage was kept.`,
        });
        return;
      }
      line.stage = a.stage;
      line.stageAt = a.deviceTime;
      line.stageSyncedAt = syncedAt;
      if (a.stage === "delivered") {
        line.proof = { photo: !!a.proof?.photo, signature: !!a.proof?.signature, signedBy: a.proof?.signedBy ?? "", deviceTime: a.deviceTime, syncedAt };
        email(s, "N19", [...leads(s, req.campId), req.cp.email], `${a.code} delivered`, `Delivered at ${a.deviceTime.split(", ")[1]}, confirmed by the driver.`);
      }
      if (a.stage === "returned") {
        returnContainer(s, a.code, line);
        email(s, "N23", leads(s, req.campId), `${a.code} is back in storage`, `Back in storage at ${STORAGE_NAMES[line.postStorage]}.`);
      }
      return;
    }
  }
}

const STAGE_ORDER: Stage[] = ["at_origin", "to_quagga", "at_quagga", "to_site", "at_drop_off", "delivered", "awaiting_collection", "to_storage", "returned"];
const stageOrder = (st: Stage): number => STAGE_ORDER.indexOf(st);

function snapshot(s: State, device: DeviceId): void {
  const d = s.devices[device];
  const stages: Record<string, { stage: Stage | null; at?: string }> = {};
  for (const req of s.requests) for (const l of req.lines) stages[l.code] = { stage: l.stage, at: l.stageAt };
  const ready: Record<string, string | undefined> = {};
  for (const [campId, r] of Object.entries(s.ready)) ready[campId] = r.at;
  d.snapshot = { at: now(s), stages, ready };
  d.saved = true;
  d.lastSync = now(s);
}

function flush(s: State, device: DeviceId): void {
  const d = s.devices[device];
  const syncedAt = now(s);
  for (const a of d.queue) applyQueued(s, a, syncedAt);
  d.queue = [];
  if (device === "driver") for (const r of s.runs) if (r.driverId === "jabu") r.lastSync = syncedAt;
  snapshot(s, device);
}

/** A phone action: straight through when online, otherwise into that phone's queue. */
function fromDevice(s: State, device: DeviceId, a: QueuedAction): void {
  tick(s, 4);
  a.deviceTime = now(s);
  const d = s.devices[device];
  if (d.online) {
    applyQueued(s, a, now(s));
    if (device === "driver") for (const r of s.runs) if (r.driverId === "jabu") r.lastSync = now(s);
    snapshot(s, device);
  } else {
    d.queue.push(a);
  }
}

/* ---------- auto-assign (05 §5.4) ---------- */

function autoAssign(s: State): void {
  const candidates: { req: TransportRequest; line: Line; size: Size }[] = [];
  for (const req of s.requests) {
    for (const line of req.lines) {
      if (line.slotState === "cancelled" || line.slotState === "draft") continue;
      if (line.pinned || line.held) continue;
      const c = getContainer(s, line.code);
      if (!c) continue;
      line.slotId = null;
      line.slotState = "requested";
      line.moved = false;
      candidates.push({ req, line, size: c.size });
    }
  }
  // Highest priority first, then paid before unpaid, then earliest submitted. Same input, same result.
  candidates.sort((a, b) =>
    priorityWeight(b.line.priority) - priorityWeight(a.line.priority) ||
    Number(isPaid(b.req)) - Number(isPaid(a.req)) ||
    a.req.submittedOrder - b.req.submittedOrder ||
    a.line.code.localeCompare(b.line.code),
  );
  const order = [...s.slots].sort((a, b) => weekMinutes(a, DAYS) - weekMinutes(b, DAYS));
  for (const { req, line, size } of candidates) {
    const need = units(size);
    const free = (id: string) => getSlot(s, id)!.capacity - usedUnits(s, id) >= need;
    let chosen: string | null = null;
    if (req.anySlot || !line.preferredSlotId) {
      // Any slot: the one with the most room, earliest on a tie.
      let best = -1;
      for (const slot of order) {
        const room = slot.capacity - usedUnits(s, slot.id);
        if (room >= need && room > best) { best = room; chosen = slot.id; }
      }
    } else if (free(line.preferredSlotId)) {
      chosen = line.preferredSlotId;
    } else {
      const pref = getSlot(s, line.preferredSlotId)!;
      const target = weekMinutes(pref, DAYS);
      const nearest = order
        .filter((x) => x.id !== pref.id && free(x.id))
        .sort((a, b) => Math.abs(weekMinutes(a, DAYS) - target) - Math.abs(weekMinutes(b, DAYS) - target) || weekMinutes(a, DAYS) - weekMinutes(b, DAYS))[0];
      chosen = nearest?.id ?? null;
    }
    if (chosen) {
      line.slotId = chosen;
      line.slotState = "proposed";
      line.moved = !req.anySlot && chosen !== line.preferredSlotId;
    } else {
      line.slotState = "unassigned";
    }
  }
}

/* ---------- runs (05 §5.5–5.7) ---------- */

function buildRuns(s: State): void {
  s.runs = s.runs.filter((r) => r.kind === "collection");
  const lines = s.requests.flatMap((req) => req.lines.filter((l) => l.slotState === "confirmed").map((line) => ({ req, line })));
  const offsite = lines.filter(({ line }) => getContainer(s, line.code)?.storage !== "quagga");
  if (offsite.length) {
    s.runs.push({
      id: "staging-danis", kind: "staging", label: "Staging · Dani's Yard → Quagga", date: "Sat 24 Apr", window: "07:00–15:00",
      driverId: "jabu", codes: offsite.map(({ line }) => line.code), destination: "quagga",
    });
  }
  const bySlot = new Map<string, string[]>();
  const orderedSlots = [...s.slots].sort((a, b) => weekMinutes(a, DAYS) - weekMinutes(b, DAYS));
  for (const slot of orderedSlots) {
    // Unpaid containers stay off the delivery runs until they're paid (Q1, decision 009).
    const codes = lines.filter(({ req, line }) => line.slotId === slot.id && isPaid(req)).map(({ line }) => line.code);
    if (codes.length) bySlot.set(slot.id, codes);
  }
  for (const [slotIdKey, codes] of bySlot) {
    const slot = getSlot(s, slotIdKey)!;
    s.runs.push({ id: `del-${slot.id}`, kind: "delivery", label: "Delivery · Convoy 1", date: slot.day, window: `${slot.start}–${slot.end}`, driverId: "jabu", slotId: slot.id, codes });
  }
}

/** Unpaid lines join their slot's run once they're paid, during operations. */
function addToRunIfPaid(s: State, req: TransportRequest): void {
  if (s.phase !== "operations" || !isPaid(req)) return;
  for (const line of req.lines) {
    if (line.slotState !== "confirmed" || !line.slotId) continue;
    const run = s.runs.find((r) => r.slotId === line.slotId);
    const slot = getSlot(s, line.slotId)!;
    if (run) {
      if (!run.codes.includes(line.code)) run.codes.push(line.code);
    } else {
      s.runs.push({ id: `del-${slot.id}`, kind: "delivery", label: "Delivery · Convoy 1", date: slot.day, window: `${slot.start}–${slot.end}`, driverId: "jabu", slotId: slot.id, codes: [line.code] });
    }
  }
}

/* ---------- the reducer ---------- */

export function reducer(prev: State, action: Action): State {
  if (action.type === "REPLACE") return action.state;
  const s: State = structuredClone(prev);

  switch (action.type) {
    case "SET_AUTH":
      s.demo.auth = action.auth;
      break;
    case "SET_THEME":
      s.demo.theme = action.theme;
      break;
    case "SET_CLOCK":
      s.clock = { day: action.day, minutes: action.minutes };
      break;
    case "ADVANCE":
      tick(s, action.minutes);
      break;
    case "SET_ACTIVE_CAMP":
      s.activeCampId = action.campId;
      break;

    /* ----- project lead ----- */

    case "REGISTER_CONTAINER": {
      const code = action.code.toUpperCase();
      if (s.containers.some((c) => c.code === code)) break;
      s.containers.push({
        code, name: action.name, campId: action.campId, size: action.size, storage: action.storage, goodStanding: false,
        yearsActive: 0, verification: "new", claim: null, yearStatus: "not_attending",
        photos: Object.fromEntries(action.photos.map((p) => [p, true])), contents: "", history: [],
      });
      log(s, "Project lead", `Registered ${code}`);
      break;
    }
    case "EDIT_CONTAINER": {
      const c = getContainer(s, action.code);
      if (!c) break;
      c.name = action.name;
      c.photos = Object.fromEntries(action.photos.map((p) => [p, true]));
      break;
    }
    case "CONFIRM_YEAR": {
      for (const c of s.containers) {
        if (c.campId !== action.campId || c.archived) continue;
        if (requestFor(s, c.code)) continue;
        c.yearStatus = action.codes.includes(c.code) ? "confirmed" : "not_attending";
      }
      break;
    }
    case "APPLY_STANDING": {
      const c = getContainer(s, action.code);
      if (c) c.standing = { status: "pending", note: action.note };
      break;
    }
    case "NOT_OURS": {
      const c = getContainer(s, action.code);
      if (c) c.notOurs = { reason: action.reason, detail: action.detail };
      break;
    }
    case "INVITE_MEMBER": {
      const camp = getCamp(s, action.campId);
      if (!camp || camp.members.some((m) => m.email === action.email)) break;
      camp.members.push({ name: action.name, email: action.email, role: action.role, status: "invited", invitedOn: s.clock.day.split(" ").slice(1).join(" ") });
      email(s, "N3", action.email, `Join ${camp.name} in the container app`, `${PEOPLE.alice.name} invited you to help manage ${camp.name}'s containers.`);
      break;
    }
    case "REMOVE_MEMBER": {
      const camp = getCamp(s, action.campId);
      if (!camp) break;
      const target = camp.members.find((m) => m.email === action.email);
      const leadsLeft = camp.members.filter((m) => m.role === "lead" && m.status === "active" && m.email !== action.email);
      if (target?.role === "lead" && !leadsLeft.length) break; // a camp always keeps a lead
      camp.members = camp.members.filter((m) => m.email !== action.email);
      break;
    }
    case "HAND_OVER_LEAD": {
      const camp = getCamp(s, action.campId);
      if (!camp) break;
      for (const m of camp.members) {
        if (m.email === action.email) m.role = "lead";
        else if (m.email === PEOPLE.alice.email) m.role = "alternate";
      }
      break;
    }
    case "DRAFT_START": {
      if (s.draft && s.draft.campId === action.campId) break;
      const codes = s.containers.filter((c) => c.campId === action.campId && c.yearStatus === "confirmed" && !requestFor(s, c.code) && !c.archived).map((c) => c.code);
      const last = s.requests.filter((r) => r.campId === action.campId).at(-1);
      s.draft = {
        campId: action.campId, step: 1, codes,
        details: Object.fromEntries(codes.map((code) => {
          const c = getContainer(s, code)!;
          return [code, { postStorage: c.storage === "capetown" ? "capetown" : c.storage, priority: c.name === "Kitchen" ? "Kitchen or infrastructure" : "", contents: c.contents }];
        })),
        detailIndex: 0,
        preferredSlotId: null, anySlot: false, split: false, perContainerSlot: {},
        cp: last ? structuredClone(last.cp) : { name: "", email: "", phone: "", self: false, account: "invited" },
        termsTransport: false, termsQuagga: false, paymentFailed: false,
      };
      break;
    }
    case "DRAFT_UPDATE":
      if (s.draft) Object.assign(s.draft, action.patch);
      break;
    case "DRAFT_DISCARD":
      s.draft = null;
      break;
    case "SUBMIT_REQUEST": {
      const d = s.draft;
      if (!d || !d.codes.length) break;
      const camp = getCamp(s, d.campId);
      if (!camp || camp.registration !== "Approved" || s.phase !== "requests_open") break; // the server checks too
      const ref = requestRefFor(s, d.campId, d.codes[0]);
      const lines: Line[] = d.codes.map((code) => ({
        code,
        postStorage: d.details[code]?.postStorage ?? getContainer(s, code)!.storage,
        priority: d.details[code]?.priority || "Other",
        contents: d.details[code]?.contents ?? "",
        preferredSlotId: d.anySlot ? null : d.split ? d.perContainerSlot[code] ?? d.preferredSlotId : d.preferredSlotId,
        slotId: null,
        slotState: "requested",
        stage: null,
      }));
      const total = lines.reduce((sum, l) => sum + linePrice(getContainer(s, l.code)!.size, getContainer(s, l.code)!.storage, l.postStorage).total, 0);
      const fee = s.edition.paymentMode === "gateway" ? cardFee(total) : 0;
      const cp: CollectionPerson = d.cp.self
        ? { name: PEOPLE.alice.name, email: PEOPLE.alice.email, phone: PEOPLE.alice.phone, self: true, account: "active" }
        : { ...d.cp, account: d.cp.email === PEOPLE.ren.email ? "active" : "invited" };
      const req: TransportRequest = {
        ref, campId: d.campId, lines, anySlot: d.anySlot, split: d.split, cp, submittedAt: now(s),
        submittedOrder: s.seq++, total, cardFee: fee, payments: [],
      };
      for (const code of d.codes) {
        const c = getContainer(s, code)!;
        const det = d.details[code];
        if (det?.contents) c.contents = det.contents;
      }
      if (action.pay === "paid" && s.edition.paymentMode === "gateway") {
        req.payments.push({ kind: "payment", amount: payable(req), method: "Card (in the app)", reference: ref, date: s.clock.day });
      }
      s.requests.push(req);
      s.draft = null;
      const paid = isPaid(req);
      email(s, "N7", [...leads(s, d.campId), cp.email], `Request ${ref} submitted`,
        `Containers ${d.codes.join(", ")}. Preferred slot: ${d.anySlot ? "any slot" : slotLabel(getSlot(s, lines[0].preferredSlotId))}. Total ${rand(payable(req))}, ${paid ? "paid. This is your receipt." : s.edition.paymentMode === "gateway" ? "not paid yet. Pay in the app: nothing is delivered until it's paid." : `pay to AfrikaBurn NPC with reference ${ref}.`} AB assigns slots after ${s.edition.deadline}.`);
      if (cp.account === "invited") {
        email(s, "N4", cp.email, `You're meeting the container truck for ${camp.name}`,
          `${PEOPLE.alice.name} named you as the collection person. Create your account, add the app to your home screen, and open it before you leave so it saves your delivery for offline use.`);
      }
      log(s, "Project lead", `Submitted ${ref}`);
      break;
    }
    case "PAY_REQUEST": {
      const req = getRequest(s, action.ref);
      if (!req || isPaid(req)) break;
      const due = payable(req) - req.payments.reduce((a, p) => a + (p.kind === "payment" ? p.amount : -p.amount), 0);
      req.payments.push({ kind: "payment", amount: due, method: "Card (in the app)", reference: req.ref, date: s.clock.day });
      email(s, "N8", leads(s, req.campId), `Receipt for ${req.ref}`, `We received ${rand(due)}. Balance: R 0.`);
      addToRunIfPaid(s, req);
      break;
    }
    case "WITHDRAW_REQUEST": {
      const req = getRequest(s, action.ref);
      if (!req || s.phase !== "requests_open" || paymentStatus(req) !== "unpaid") break;
      for (const l of req.lines) l.slotState = "cancelled";
      break;
    }
    case "ACCEPT_OFFER": {
      const req = getRequest(s, action.ref);
      if (!req) break;
      for (const l of req.lines) if (l.slotState === "offered") l.slotState = "confirmed";
      email(s, "N11", [...leads(s, req.campId), req.cp.email], `Your slot for ${req.ref} is confirmed`,
        req.lines.map((l) => `${l.code}: ${slotLabel(getSlot(s, l.slotId))}`).join(". ") + `. Drop-off at ERF ${getCamp(s, req.campId)?.erf ?? "to be placed"}.`);
      break;
    }
    case "REQUEST_CHANGE": {
      const req = getRequest(s, action.ref);
      if (!req || (req.change && req.change.status === "open")) break; // one open change at a time
      req.change = { ...action.change, sentAt: now(s), status: "open" };
      for (const l of req.lines) if (l.slotState === "offered" || l.slotState === "confirmed") l.slotState = "change_requested";
      break;
    }
    case "CLAIM_CAMP": {
      const camp = getCamp(s, action.campId);
      if (!camp) break;
      if (action.runsIt) {
        if (action.displayName) camp.name = action.displayName;
        camp.members = [{ name: PEOPLE.alice.name, email: PEOPLE.alice.email, role: "lead", status: "active" }];
      } else {
        camp.claimContact = action.newContact ? { name: "", email: action.newContact } : undefined;
        log(s, "Project lead", `Said someone else runs ${camp.name}${action.newContact ? ` (${action.newContact})` : ""}`);
      }
      break;
    }
    case "CLAIM_CONTAINER": {
      const c = getContainer(s, action.code);
      if (!c) break;
      c.claim = "claimed";
      const camp = getCamp(s, c.campId);
      if (camp && s.containers.filter((x) => x.campId === camp.id).every((x) => x.claim === "claimed" || x.notOurs)) camp.unclaimed = false;
      break;
    }

    /* ----- coordinator ----- */

    case "SAVE_PRICES":
      s.edition.pricesConfirmed = true;
      log(s, "Coordinator", "Saved 2027 prices");
      break;
    case "SET_PAYMENT_MODE":
      s.edition.paymentMode = action.mode;
      break;
    case "SET_CONTENTS_REQUIRED":
      s.edition.contentsRequired = action.required;
      break;
    case "INVITE_DRIVER": {
      s.drivers.push({ id: `drv-${s.seq++}`, name: action.email, phone: "", company: "LosKop Transport", convoy: action.convoy, account: "invited" });
      email(s, "N5", action.email, "Create your driver account", "Your runs will appear here once the coordinator assigns them.");
      break;
    }
    case "SET_DRIVER_ACCOUNT": {
      if (action.account === "inactive") s.drivers = s.drivers.filter((d) => d.id !== action.id);
      else {
        const d = s.drivers.find((x) => x.id === action.id);
        if (d) d.account = action.account;
      }
      break;
    }
    case "OPEN_REQUESTS": {
      if (!s.edition.pricesConfirmed || s.phase !== "setup") break;
      s.phase = "requests_open";
      const approved = s.camps.filter((c) => c.registration === "Approved" && !c.unclaimed && s.containers.some((x) => x.campId === c.id));
      for (const camp of approved) {
        email(s, "N6", leads(s, camp.id), `Container requests are open for ${s.edition.year}`, `Request transport by ${s.edition.deadline}. Confirm your containers, pick a preferred slot and pay in the app.`);
      }
      log(s, "Coordinator", "Opened requests");
      break;
    }
    case "FLAG_LINE": {
      const found = findLine(s, action.code);
      if (!found) break;
      found.line.flag = { reason: action.reason, note: action.note, notified: action.notify };
      if (action.notify) email(s, "N9", leads(s, found.req.campId), `Please check ${action.code}`, `${action.reason}. ${action.note}`);
      break;
    }
    case "CLEAR_FLAG": {
      const found = findLine(s, action.code);
      if (found) found.line.flag = undefined;
      break;
    }
    case "RECORD_PAYMENT": {
      const req = getRequest(s, action.ref);
      if (!req || action.amount <= 0) break;
      req.payments.push({ kind: action.kind, amount: action.amount, method: action.method, reference: action.reference, date: action.date });
      const net = req.payments.reduce((a, p) => a + (p.kind === "payment" ? p.amount : -p.amount), 0);
      email(s, "N8", leads(s, req.campId), `${action.kind === "payment" ? "Receipt" : "Refund"} for ${req.ref}`, `${action.kind === "payment" ? "We received" : "We refunded"} ${rand(action.amount)}. Balance: ${rand(Math.max(0, payable(req) - net))}.`);
      log(s, "Coordinator", `Recorded ${action.kind} of ${rand(action.amount)} on ${req.ref}`);
      addToRunIfPaid(s, req);
      break;
    }
    case "CLOSE_REQUESTS":
      if (s.phase !== "requests_open") break;
      s.phase = "assignment";
      log(s, "Coordinator", "Closed requests");
      break;
    case "TOGGLE_HOLD": {
      const found = findLine(s, action.code);
      if (found) found.line.held = !found.line.held;
      break;
    }
    case "AUTO_ASSIGN":
      if (s.phase !== "assignment" || s.edition.confirmedAndNotified) break;
      autoAssign(s);
      log(s, "Coordinator", "Ran auto-assign");
      break;
    case "MOVE_LINE": {
      const found = findLine(s, action.code);
      if (!found || s.edition.confirmedAndNotified) break;
      const c = getContainer(s, action.code)!;
      if (action.slotId && usedUnits(s, action.slotId, action.code) + units(c.size) > getSlot(s, action.slotId)!.capacity) break; // never over capacity
      found.line.slotId = action.slotId;
      found.line.slotState = action.slotId ? "proposed" : "unassigned";
      found.line.pinned = true;
      found.line.held = false;
      found.line.moved = !!action.slotId && !found.req.anySlot && action.slotId !== found.line.preferredSlotId;
      break;
    }
    case "CONFIRM_NOTIFY": {
      if (s.edition.confirmedAndNotified) break;
      s.edition.confirmedAndNotified = true;
      for (const req of s.requests) {
        const live = req.lines.filter((l) => l.slotState !== "cancelled");
        if (!live.length) continue;
        let offered = false;
        for (const l of live) {
          if (l.slotState === "proposed" || l.slotState === "requested") {
            if (!l.slotId) { l.slotState = "unassigned"; continue; }
            if (l.moved) { l.slotState = "offered"; offered = true; } else l.slotState = "confirmed";
          }
        }
        if (offered) {
          req.respondBy = s.edition.respondBy;
          req.offerReason = action.message;
          email(s, "N12", leads(s, req.campId), `AB offered a different slot for ${req.ref}`,
            `${live.filter((l) => l.slotState === "offered").map((l) => `${l.code}: ${slotLabel(getSlot(s, l.slotId))} (you asked for ${slotLabel(getSlot(s, l.preferredSlotId))})`).join(". ")}. ${action.message} Respond by ${req.respondBy}.`);
        }
        const confirmed = live.filter((l) => l.slotState === "confirmed");
        if (confirmed.length) {
          email(s, "N11", [...leads(s, req.campId), req.cp.email], `Your slot for ${req.ref}`,
            confirmed.map((l) => `${l.code}: ${slotLabel(getSlot(s, l.slotId))}`).join(". ") + `. Drop-off at ERF ${getCamp(s, req.campId)?.erf ?? "to be placed"}.`);
        }
        if (live.some((l) => l.slotState === "unassigned")) {
          email(s, "N16", leads(s, req.campId), `We're still working on your slot (${req.ref})`, "Nothing for you to do right now. We'll offer you a slot.");
        }
      }
      log(s, "Coordinator", "Confirmed and notified camps");
      break;
    }
    case "DECIDE_CHANGE": {
      const req = getRequest(s, action.ref);
      if (!req?.change || req.change.status !== "open") break;
      const ch = req.change;
      if (action.decision === "deny") {
        ch.status = "denied";
        for (const l of req.lines) if (l.slotState === "change_requested") l.slotState = l.moved ? "offered" : "confirmed";
        // A denied change on an offer leaves the offer standing.
        for (const l of req.lines) if (l.slotState === "offered" && !req.respondBy) l.slotState = "confirmed";
      } else {
        const target = action.slotId ?? ch.slot ?? null;
        const live = req.lines.filter((l) => l.slotState === "change_requested");
        if (ch.cancel) {
          for (const l of live) l.slotState = "cancelled";
        } else if (target) {
          const need = live.reduce((a, l) => a + units(getContainer(s, l.code)!.size), 0);
          const usedWithout = usedUnits(s, target) - live.filter((l) => l.slotId === target).reduce((a, l) => a + units(getContainer(s, l.code)!.size), 0);
          if (usedWithout + need > getSlot(s, target)!.capacity) break; // capacity is checked live
          for (const l of live) { l.slotId = target; l.slotState = action.decision === "offer" ? "offered" : "confirmed"; l.moved = false; }
        } else {
          for (const l of live) l.slotState = "confirmed";
        }
        ch.status = action.decision === "offer" ? "offered" : "approved";
        if (action.decision === "offer") req.respondBy = s.edition.respondBy;
      }
      email(s, "N15", leads(s, req.campId), `Your change request for ${req.ref}`,
        `${ch.status === "denied" ? "Denied" : ch.status === "offered" ? "AB offered another option" : "Approved"}. ${action.reason}`);
      log(s, "Coordinator", `Change on ${req.ref}: ${ch.status}`);
      break;
    }
    case "PLACE_BY_HAND": {
      const found = findLine(s, action.code);
      if (!found) break;
      const c = getContainer(s, action.code)!;
      if (usedUnits(s, action.slotId, action.code) + units(c.size) > getSlot(s, action.slotId)!.capacity) break;
      found.line.slotId = action.slotId;
      found.line.slotState = s.edition.confirmedAndNotified ? "offered" : "proposed";
      found.line.moved = true;
      found.line.pinned = true;
      if (s.edition.confirmedAndNotified) {
        found.req.respondBy = s.edition.respondBy;
        email(s, "N12", leads(s, found.req.campId), `AB offered a slot for ${found.req.ref}`, `${action.code}: ${slotLabel(getSlot(s, action.slotId))}. Respond by ${found.req.respondBy}.`);
      }
      break;
    }
    case "START_OPERATIONS": {
      if (s.phase !== "assignment" || !s.edition.confirmedAndNotified) break;
      for (const req of s.requests) {
        const offered = req.lines.filter((l) => l.slotState === "offered");
        if (offered.length) {
          for (const l of offered) l.slotState = "confirmed";
          email(s, "N14", [...leads(s, req.campId), req.cp.email], `Your slot for ${req.ref} is confirmed`, "The respond-by time passed, so the offered slot is now confirmed. You can still request a change.");
        }
      }
      s.phase = "operations";
      for (const req of s.requests) {
        for (const l of req.lines) {
          if (l.slotState !== "confirmed") continue;
          const c = getContainer(s, l.code)!;
          l.stage = c.storage === "quagga" ? "at_quagga" : "at_origin";
          l.stageAt = now(s);
          l.stageSyncedAt = now(s);
        }
        if (req.lines.some((l) => l.slotState === "confirmed")) {
          const first = getSlot(s, req.lines.find((l) => l.slotState === "confirmed")!.slotId);
          email(s, "N17", [...leads(s, req.campId), req.cp.email], `Delivery prep for ${first?.day ?? "build week"}`,
            "Open the app while you have signal so it saves your details. On the morning of your slot, walk to the wifi box and send \"ready\".");
        }
      }
      buildRuns(s);
      log(s, "Coordinator", "Started operations");
      break;
    }
    case "MARK_READY_BY_HAND":
      s.ready[action.campId] = { at: now(s), syncedAt: now(s), byHand: true };
      log(s, "Coordinator", `Marked ${getCamp(s, action.campId)?.name} ready by hand`);
      break;
    case "SEND_READY_REMINDER": {
      const req = s.requests.find((r) => r.campId === action.campId && r.lines.some((l) => l.slotState === "confirmed"));
      if (req) email(s, "N22", req.cp.email, "Are you ready to receive?", "Walk to the wifi box and tap \"I'm ready to receive\" so the driver knows.");
      break;
    }
    case "OVERRIDE_STAGE": {
      const found = findLine(s, action.code);
      if (!found || !action.reason.trim()) break;
      found.line.stage = action.stage;
      found.line.stageAt = now(s);
      found.line.stageSyncedAt = now(s);
      found.line.override = { stage: action.stage, reason: action.reason, at: now(s) };
      if (action.stage === "delivered") {
        found.line.proof = { photo: false, signature: false, signedBy: "", deviceTime: now(s), syncedAt: now(s), override: action.reason };
        email(s, "N19", [...leads(s, found.req.campId), found.req.cp.email], `${action.code} delivered`, `Delivered at ${hhmm(s.clock.minutes)}, recorded by AB.`);
      }
      if (action.stage === "returned") returnContainer(s, action.code, found.line);
      log(s, "Coordinator", `Override ${action.code} to ${action.stage}: ${action.reason}`);
      break;
    }
    case "SET_ISSUE_STATUS": {
      const it = s.issues.find((i) => i.id === action.id);
      if (it) {
        it.status = action.status;
        if (action.note) it.note += ` · ${action.note}`;
      }
      break;
    }
    case "RETURN_TO_QUAGGA": {
      const it = s.issues.find((i) => i.id === action.issueId);
      if (!it) break;
      const found = findLine(s, it.code);
      if (found) { found.line.stage = "at_quagga"; found.line.stageAt = now(s); found.line.stageSyncedAt = now(s); }
      it.status = "in_progress";
      it.note += " · Back to Quagga, to be rescheduled";
      break;
    }
    case "RESCHEDULE_LINE": {
      const found = findLine(s, action.code);
      if (!found) break;
      const c = getContainer(s, action.code)!;
      if (usedUnits(s, action.slotId, action.code) + units(c.size) > getSlot(s, action.slotId)!.capacity) break;
      for (const r of s.runs) r.codes = r.codes.filter((x) => x !== action.code);
      found.line.slotId = action.slotId;
      found.line.slotState = "confirmed";
      addToRunIfPaid(s, found.req);
      for (const it of s.issues) if (it.code === action.code && it.status !== "resolved") { it.status = "resolved"; it.note += ` · Rescheduled to ${slotShort(getSlot(s, action.slotId))}`; }
      email(s, "N21", [...leads(s, found.req.campId), found.req.cp.email], `New slot for ${action.code}`, `${slotLabel(getSlot(s, action.slotId))}. ${action.reason}`);
      break;
    }
    case "RESCHEDULE_SLOT": {
      const affected = s.requests.flatMap((req) => req.lines.filter((l) => l.slotId === action.fromSlotId && l.slotState === "confirmed").map((line) => ({ req, line })));
      const need = affected.reduce((a, x) => a + units(getContainer(s, x.line.code)!.size), 0);
      if (usedUnits(s, action.toSlotId) + need > getSlot(s, action.toSlotId)!.capacity) break;
      for (const { line } of affected) {
        for (const r of s.runs) r.codes = r.codes.filter((x) => x !== line.code);
        line.slotId = action.toSlotId;
      }
      for (const req of new Set(affected.map((x) => x.req))) {
        addToRunIfPaid(s, req);
        email(s, "N21", [...leads(s, req.campId), req.cp.email], `Your delivery slot moved`, `New slot: ${slotLabel(getSlot(s, action.toSlotId))}. ${action.reason}`);
      }
      s.runs = s.runs.filter((r) => r.kind !== "delivery" || r.codes.length);
      log(s, "Coordinator", `Moved slot ${action.fromSlotId} to ${action.toSlotId}: ${action.reason}`);
      break;
    }
    case "END_EVENT": {
      if (s.phase !== "operations") break;
      s.phase = "post_event";
      for (const req of s.requests) for (const l of req.lines) {
        if (l.stage === "delivered") { l.stage = "awaiting_collection"; l.stageAt = now(s); l.stageSyncedAt = now(s); }
      }
      log(s, "Coordinator", "Event over: collection planning");
      break;
    }
    case "CREATE_COLLECTION_RUN": {
      const rank: Record<StorageId, number> = { quagga: 0, danis: 1, capetown: 2 };
      const taken = new Set(s.runs.filter((r) => r.kind === "collection").flatMap((r) => r.codes));
      const lines = s.requests.flatMap((req) => req.lines.map((line) => ({ req, line })))
        .filter(({ line }) => line.stage === "awaiting_collection" && getContainer(s, line.code)?.packed && !taken.has(line.code))
        .sort((a, b) => rank[a.line.postStorage] - rank[b.line.postStorage]);
      if (!lines.length) break;
      const n = s.runs.filter((r) => r.kind === "collection").length + 1;
      s.runs.push({ id: `col-${n}`, kind: "collection", label: `Collection ${n}`, date: "Mon 10 May", window: "08:00–12:00", driverId: "jabu", codes: lines.map(({ line }) => line.code) });
      for (const { req, line } of lines) {
        email(s, "N23", leads(s, req.campId), `Collection scheduled for ${line.code}`, `Mon 10 May, 08:00–12:00. It goes back to ${STORAGE_NAMES[line.postStorage]}.`);
      }
      break;
    }
    case "CLOSE_YEAR": {
      if (s.phase !== "post_event") break;
      s.phase = "closed";
      for (const req of s.requests) for (const l of req.lines) {
        if (l.stage !== "returned") continue;
        const c = getContainer(s, l.code)!;
        c.yearsActive += 1;
        c.lastUsed = s.edition.year;
      }
      log(s, "Coordinator", `Closed ${s.edition.year}`);
      break;
    }
    case "VERIFY_CONTAINER": {
      const c = getContainer(s, action.code);
      if (!c) break;
      c.verification = action.ok ? "verified" : "flagged";
      if (!action.ok) email(s, "N25", leads(s, c.campId), `Please check ${c.code}`, action.note || "Something needs fixing on this container.");
      break;
    }
    case "DECIDE_STANDING": {
      const c = getContainer(s, action.code);
      if (!c?.standing) break;
      c.standing.status = action.approve ? "approved" : "declined";
      if (action.approve) c.goodStanding = true;
      email(s, "N26", leads(s, c.campId), `Good standing for ${c.code}: ${action.approve ? "approved" : "declined"}`, action.note || (action.approve ? "It can be stored at Quaggafontein for free." : ""));
      if (action.approve) email(s, "N24", leads(s, c.campId), `${c.code} now has good standing`, "You can choose Quaggafontein for storage after the event.");
      break;
    }
    case "RESOLVE_NOT_OURS": {
      const c = getContainer(s, action.code);
      if (c) { c.archived = true; c.yearStatus = "not_attending"; }
      break;
    }
    case "SEND_MESSAGE": {
      for (const id of action.campIds) email(s, "N22", leads(s, id), action.subject, action.body);
      log(s, "Coordinator", `Messaged ${action.campIds.length} camps: ${action.subject}`);
      break;
    }
    case "MIGRATION_STEP":
      s.migration.step = action.step;
      break;
    case "SEND_CLAIM_EMAILS": {
      for (const camp of s.camps.filter((c) => c.unclaimed && c.claimContact)) {
        email(s, "N1", camp.claimContact!.email, "Claim your containers for 2027", `Last year you looked after ${s.containers.filter((c) => c.campId === camp.id).length} containers for ${camp.name}. Claim them so you can request transport for 2027.`);
      }
      s.migration.emailsSent = true;
      break;
    }

    /* ----- phones on site ----- */

    case "DEVICE_ONLINE": {
      const d = s.devices[action.device];
      d.online = action.online;
      if (action.online) { tick(s, 2); flush(s, action.device); }
      break;
    }
    case "DEVICE_SAVE":
      if (s.devices[action.device].online) snapshot(s, action.device);
      break;
    case "CP_READY":
      fromDevice(s, "cp", { id: s.seq++, kind: "ready", campId: action.campId, deviceTime: "" });
      break;
    case "CP_PROBLEM":
      fromDevice(s, "cp", { id: s.seq++, kind: "problem", code: action.code, type: action.problem, note: action.note, deviceTime: "" });
      break;
    case "DRIVER_STAGE":
      fromDevice(s, "driver", { id: s.seq++, kind: "stage", runId: action.runId, code: action.code, stage: action.stage, proof: action.proof, deviceTime: "" });
      break;
    case "DRIVER_ISSUE":
      fromDevice(s, "driver", { id: s.seq++, kind: "issue", runId: action.runId, code: action.code, type: action.issue, note: action.note, backToQuagga: action.backToQuagga, deviceTime: "" });
      break;
    case "LEAD_PACKED":
      fromDevice(s, "lead", { id: s.seq++, kind: "packed", code: action.code, locked: action.locked, deviceTime: "" });
      break;
  }
  return s;
}

/** What a phone shows for a stage: its own queued taps on top of what it last saved. */
export function deviceStage(s: State, device: DeviceId, code: string): { stage: Stage | null; at?: string; pending: boolean } {
  const d = s.devices[device];
  const queued = [...d.queue].reverse().find((a) => (a.kind === "stage" && a.code === code) || (a.kind === "issue" && a.code === code && a.backToQuagga));
  if (queued?.kind === "stage") return { stage: queued.stage, at: queued.deviceTime, pending: true };
  if (queued?.kind === "issue") return { stage: "at_quagga", at: queued.deviceTime, pending: true };
  if (d.online || !d.snapshot) {
    const found = requestFor(s, code);
    return { stage: found?.line.stage ?? null, at: found?.line.stageAt, pending: false };
  }
  const snap = d.snapshot.stages[code];
  return { stage: snap?.stage ?? null, at: snap?.at, pending: false };
}

export { stageOrder };
