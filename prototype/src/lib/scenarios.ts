/* Ready-made moments in the year. Each one is built by replaying the same actions a person would
   take from the seed, so every preset is a state the app can really reach. */

import { reducer, type Action } from "./reducer.ts";
import { payable } from "./model.ts";
import { PEOPLE, seed } from "./seed.ts";
import type { CollectionPerson, State, WizardDraft } from "./types.ts";

export interface Scenario {
  id: string;
  label: string;
  when: string;
  blurb: string;
}

export const SCENARIOS: Scenario[] = [
  { id: "setup", label: "Setup", when: "Thu 14 Jan", blurb: "The coordinator sets prices, slots, drivers and rules. Requests aren't open yet." },
  { id: "requests_open", label: "Requests open", when: "Tue 2 Mar", blurb: "Two camps have requested. Camp 404 hasn't yet: request transport as Alice." },
  { id: "assignment", label: "Requests closed", when: "Mon 15 Mar", blurb: "Every request is in. The coordinator runs auto-assign and notifies camps." },
  { id: "offered", label: "Slots sent", when: "Tue 16 Mar", blurb: "Camps have their slots. Camp 404's workshop got a different slot to respond to." },
  { id: "build_week", label: "Build week", when: "Tue 27 Apr, 07:30", blurb: "Delivery day for Camp 404. Phones on site are offline until they reach the wifi box or the gate." },
  { id: "post_event", label: "After the event", when: "Mon 3 May", blurb: "Containers wait for collection. Mark them packed, then plan collection runs." },
];

const run = (s: State, ...actions: Action[]): State => actions.reduce(reducer, s);

function submit(s: State, campId: string, patch: Partial<WizardDraft>, details: Record<string, { priority: string }>, pay: "paid" | "later"): State {
  let next = run(s, { type: "SET_ACTIVE_CAMP", campId }, { type: "DRAFT_DISCARD" }, { type: "DRAFT_START", campId });
  const d = next.draft!;
  const merged = Object.fromEntries(d.codes.map((code) => [code, { ...d.details[code], ...(details[code] ?? {}) }]));
  next = run(next, { type: "DRAFT_UPDATE", patch: { ...patch, details: merged, termsTransport: true, termsQuagga: true } }, { type: "SUBMIT_REQUEST", pay });
  return run(next, { type: "SET_ACTIVE_CAMP", campId: "camp-404" });
}

const crew = (name: string, email: string, phone: string): CollectionPerson => ({ name, email, phone, self: false, account: "active" });

function requestsOpen(): State {
  let s = run(seed(), { type: "SET_CLOCK", day: "Thu 14 Jan", minutes: 10 * 60 }, { type: "SAVE_PRICES" },
    { type: "SET_CLOCK", day: "Tue 9 Feb", minutes: 8 * 60 }, { type: "OPEN_REQUESTS" });
  s = run(s, { type: "SET_CLOCK", day: "Wed 10 Feb", minutes: 19 * 60 + 12 });
  s = submit(s, "karoo-kombuis", { preferredSlotId: "tue-0930", cp: crew("Kombuis crew", "kombuis@example.com", "+27 00 000 0011") },
    { "KK-1": { priority: "Kitchen or infrastructure" }, "KK-2": { priority: "Kitchen or infrastructure" } }, "paid");
  s = run(s, { type: "SET_CLOCK", day: "Fri 12 Feb", minutes: 8 * 60 + 40 });
  s = submit(s, "long-drop-inn", { preferredSlotId: "tue-0930", split: true, perContainerSlot: { "LDI-1": "tue-0930", "LDI-2": "tue-1100" }, cp: crew("Long Drop crew", "longdrop@example.com", "+27 00 000 0013") },
    { "LDI-1": { priority: "Kitchen or infrastructure" }, "LDI-2": { priority: "Theme camp core" } }, "later");
  s = run(s, { type: "SET_CLOCK", day: "Mon 15 Feb", minutes: 11 * 60 },
    { type: "FLAG_LINE", code: "LDI-2", reason: "Missing or unclear photos", note: "The side photo doesn't show the code.", notify: true },
    { type: "SET_CLOCK", day: "Tue 2 Mar", minutes: 10 * 60 });
  return s;
}

function assignment(): State {
  let s = requestsOpen();
  s = run(s, { type: "SET_CLOCK", day: "Tue 2 Mar", minutes: 10 * 60 + 20 }, { type: "CONFIRM_YEAR", campId: "camp-404", codes: ["FOF-1", "FOF-2"] });
  s = submit(s, "camp-404", { preferredSlotId: "tue-0930", cp: { name: PEOPLE.ren.name, email: PEOPLE.ren.email, phone: PEOPLE.ren.phone, self: false, account: "active" } },
    { "FOF-1": { priority: "Kitchen or infrastructure" }, "FOF-2": { priority: "Kitchen or infrastructure" } }, "later");
  return run(s, { type: "SET_CLOCK", day: "Fri 12 Mar", minutes: 17 * 60 }, { type: "CLOSE_REQUESTS" }, { type: "SET_CLOCK", day: "Mon 15 Mar", minutes: 9 * 60 });
}

function offered(): State {
  return run(assignment(), { type: "AUTO_ASSIGN" },
    { type: "CONFIRM_NOTIFY", message: "Your requested slot was full. This was the closest available." },
    { type: "SET_CLOCK", day: "Tue 16 Mar", minutes: 9 * 60 });
}

function buildWeek(): State {
  let s = run(offered(), { type: "SET_CLOCK", day: "Tue 16 Mar", minutes: 9 * 60 + 30 }, { type: "ACCEPT_OFFER", ref: "FOF-27-1" },
    { type: "SET_CLOCK", day: "Mon 22 Mar", minutes: 12 * 60 }, { type: "PAY_REQUEST", ref: "FOF-27-1" },
    { type: "SET_CLOCK", day: "Fri 23 Apr", minutes: 12 * 60 }, { type: "START_OPERATIONS" });
  // Staging run on Saturday: Dani's Yard to Quagga, with the driver's phone online at the yard.
  s = run(s, { type: "SET_CLOCK", day: "Sat 24 Apr", minutes: 7 * 60 + 30 }, { type: "DEVICE_ONLINE", device: "driver", online: true });
  for (const run_ of s.runs.filter((r) => r.kind === "staging")) {
    for (const code of run_.codes) {
      s = run(s, { type: "DRIVER_STAGE", runId: run_.id, code, stage: "to_quagga" }, { type: "ADVANCE", minutes: 50 }, { type: "DRIVER_STAGE", runId: run_.id, code, stage: "at_quagga", proof: { photo: true, signature: false, signedBy: "" } });
    }
  }
  // Ren saves the delivery on Sunday evening, with signal.
  s = run(s, { type: "SET_CLOCK", day: "Sun 25 Apr", minutes: 18 * 60 + 30 }, { type: "DEVICE_ONLINE", device: "cp", online: true }, { type: "DEVICE_SAVE", device: "cp" },
    { type: "DEVICE_ONLINE", device: "lead", online: true }, { type: "DEVICE_SAVE", device: "lead" },
    { type: "SET_CLOCK", day: "Tue 27 Apr", minutes: 7 * 60 + 10 }, { type: "DEVICE_ONLINE", device: "driver", online: true },
    { type: "SET_CLOCK", day: "Tue 27 Apr", minutes: 7 * 60 + 20 }, { type: "MARK_READY_BY_HAND", campId: "karoo-kombuis" },
    { type: "SET_CLOCK", day: "Tue 27 Apr", minutes: 7 * 60 + 30 },
    { type: "DEVICE_ONLINE", device: "cp", online: false }, { type: "DEVICE_ONLINE", device: "lead", online: false });
  // The Kombuis crew sent their ready signal from the wifi box: not by hand.
  s.ready["karoo-kombuis"] = { at: "Tue 27 Apr, 07:20", syncedAt: "Tue 27 Apr, 07:20" };
  s.log = s.log.filter((l) => !l.what.startsWith("Marked Karoo"));
  return s;
}

function postEvent(): State {
  let s = buildWeek();
  const ldi = s.requests.find((r) => r.campId === "long-drop-inn")!;
  s = run(s, { type: "RECORD_PAYMENT", ref: ldi.ref, kind: "payment", amount: payable(ldi), method: "EFT", reference: ldi.ref, date: "Mon 26 Apr" },
    { type: "DEVICE_ONLINE", device: "driver", online: true }, { type: "CP_READY", campId: "camp-404" });
  for (const r of s.runs.filter((x) => x.kind === "delivery")) {
    s = run(s, { type: "SET_CLOCK", day: r.date, minutes: Number(r.window.slice(0, 2)) * 60 });
    for (const code of r.codes) {
      s = run(s, { type: "DRIVER_STAGE", runId: r.id, code, stage: "to_site" }, { type: "DRIVER_STAGE", runId: r.id, code, stage: "at_drop_off" },
        { type: "DRIVER_STAGE", runId: r.id, code, stage: "delivered", proof: { photo: true, signature: true, signedBy: "Camp crew" } });
    }
  }
  s = run(s, { type: "SET_CLOCK", day: "Sun 2 May", minutes: 12 * 60 }, { type: "END_EVENT" }, { type: "SET_CLOCK", day: "Mon 3 May", minutes: 9 * 60 },
    { type: "DEVICE_ONLINE", device: "lead", online: false });
  return s;
}

export function buildScenario(id: string): State {
  const make: Record<string, () => State> = {
    setup: seed,
    requests_open: requestsOpen,
    assignment,
    offered,
    build_week: buildWeek,
    post_event: postEvent,
  };
  const s = (make[id] ?? seed)();
  return { ...s, scenario: id };
}
