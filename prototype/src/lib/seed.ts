/* The starting world for the demo: AfrikaBurn 2027, in the setup phase.
   Everything here is fictional (AGENTS.md, Cast). Dates are examples (open question Q10). */

import type { Camp, Container, Driver, Edition, Slot, State } from "./types.ts";

export const YEAR = 2027;

export const DAYS = ["Mon 26 Apr", "Tue 27 Apr", "Wed 28 Apr", "Thu 29 Apr", "Fri 30 Apr"];
export const SLOT_TIMES: [string, string][] = [
  ["08:00", "09:30"],
  ["09:30", "11:00"],
  ["11:00", "12:30"],
  ["12:30", "14:00"],
  ["14:00", "15:30"],
  ["15:30", "17:00"],
  ["17:00", "18:30"],
];
/** Two convoys of 4 units each. A 6 m container is 1 unit, a 12 m is 2. */
export const SLOT_CAPACITY = 8;

export function slotId(day: string, start: string): string {
  return `${day.slice(0, 3).toLowerCase()}-${start.replace(":", "")}`;
}

export function makeSlots(): Slot[] {
  return DAYS.flatMap((day) =>
    SLOT_TIMES.map(([start, end]) => ({ id: slotId(day, start), day, start, end, capacity: SLOT_CAPACITY })),
  );
}

/** The pack's proposed list (02-data-model.md §Edition settings): proposed, not decided. */
export const PRIORITY_REASONS: { label: string; weight: number }[] = [
  { label: "Tent / shade setup", weight: 3 },
  { label: "Site access", weight: 2 },
  { label: "Perishables", weight: 2 },
  { label: "General", weight: 1 },
];

export const REQUIRED_PHOTOS = ["Front with code", "Side"];
export const OPTIONAL_PHOTOS = ["Inside"];

export const PEOPLE = {
  alice: { name: "Alice Hatter", email: "alice@example.com", phone: "+27 00 000 0000" },
  ren: { name: "Ren Notfound", email: "ren@example.com", phone: "+27 00 000 0001" },
  jabu: { name: "Jabu", email: "jabu@example.com", phone: "+27 00 000 0002" },
  kim: { name: "Kim van Zyl", email: "kim@example.com", phone: "+27 00 000 0003" },
};

const camps: Camp[] = [
  {
    id: "camp-404",
    name: "Camp 404",
    kind: "Theme camp",
    registration: "Approved",
    erf: "B12",
    mapPos: "FOF · 2ish Binnekring",
    members: [
      { name: PEOPLE.alice.name, email: PEOPLE.alice.email, role: "lead", status: "active" },
      { name: PEOPLE.ren.name, email: PEOPLE.ren.email, role: "alternate", status: "active" },
      { name: "", email: "crew@example.com", role: "alternate", status: "invited", invitedOn: "3 Feb" },
    ],
  },
  {
    id: "karoo-kombuis",
    name: "Karoo Kombuis",
    kind: "Theme camp",
    registration: "Approved",
    erf: "K7",
    mapPos: "KK · 4:30 & Rim",
    members: [{ name: "Kombuis crew", email: "kombuis@example.com", role: "lead", status: "active" }],
  },
  {
    id: "long-drop-inn",
    name: "The Long Drop Inn",
    kind: "Theme camp",
    registration: "Approved",
    erf: "L3",
    mapPos: "LDI · 3 Binnekring",
    members: [{ name: "Long Drop crew", email: "longdrop@example.com", role: "lead", status: "active" }],
  },
  {
    id: "dust-bunnies",
    name: "Dust Bunnies",
    kind: "Theme camp",
    registration: "Approved",
    erf: "D4",
    mapPos: "DB · 5 Buitekring",
    members: [{ name: PEOPLE.alice.name, email: PEOPLE.alice.email, role: "lead", status: "active" }],
  },
  {
    id: "vuurvlieg",
    name: "Vuurvlieg Collective",
    kind: "Artwork",
    registration: "Pending review",
    members: [{ name: PEOPLE.alice.name, email: PEOPLE.alice.email, role: "lead", status: "active" }],
  },
  {
    id: "stofpad",
    name: "Stofpad Saloon",
    kind: "Theme camp",
    registration: "Approved",
    erf: "S9",
    mapPos: "SPS · 7 Binnekring",
    members: [],
    unclaimed: true,
    claimContact: { name: PEOPLE.alice.name, email: PEOPLE.alice.email },
  },
];

const photos = (...labels: string[]) => Object.fromEntries(labels.map((l) => [l, true]));

function container(c: Partial<Container> & Pick<Container, "code" | "name" | "campId" | "size" | "storage">): Container {
  return {
    goodStanding: false,
    yearsActive: 1,
    lastUsed: 2026,
    verification: "verified",
    claim: "claimed",
    yearStatus: "confirmed",
    photos: photos("Front with code", "Side"),
    contents: "",
    history: [],
    ...c,
  };
}

const containers: Container[] = [
  container({
    code: "FOF-1", name: "Kitchen", campId: "camp-404", size: 6, storage: "quagga", goodStanding: true, yearsActive: 3,
    photos: photos("Front with code", "Side", "Camo paint"),
    contents: "Gas stove, 2 fridges, pots and pans, 4 gas bottles (empty)",
    history: [{ year: 2026, slot: "Tue 09:30", returnedTo: "Quagga" }, { year: 2025, slot: "Mon 14:00", returnedTo: "Quagga" }],
  }),
  container({
    code: "FOF-2", name: "Workshop", campId: "camp-404", size: 12, storage: "danis", yearsActive: 2,
    contents: "Tools, generator, shade poles, 2 ladders",
    history: [{ year: 2026, slot: "Tue 09:30", returnedTo: "Dani's Yard" }, { year: 2025, slot: "Wed 11:00", returnedTo: "Dani's Yard" }],
  }),
  container({
    code: "FOF-3", name: "Shade and lights", campId: "camp-404", size: 6, storage: "quagga", goodStanding: true, yearsActive: 3,
    yearStatus: "not_attending", photos: photos("Front with code", "Side", "Camo paint"),
    contents: "Shade cloth, festoon lights, cable reels",
    history: [{ year: 2026, slot: "Tue 11:00", returnedTo: "Quagga" }],
  }),
  container({ code: "KK-1", name: "Kombuis kitchen", campId: "karoo-kombuis", size: 12, storage: "quagga", goodStanding: true, yearsActive: 4, contents: "Kitchen and cold room" }),
  container({ code: "KK-2", name: "Dining", campId: "karoo-kombuis", size: 12, storage: "quagga", goodStanding: true, yearsActive: 4, contents: "Tables, benches, shade" }),
  container({ code: "LDI-1", name: "Bar", campId: "long-drop-inn", size: 12, storage: "quagga", goodStanding: true, yearsActive: 3, contents: "Bar counter, sound system" }),
  container({ code: "LDI-2", name: "Ablutions", campId: "long-drop-inn", size: 6, storage: "danis", yearsActive: 1, photos: photos("Front with code"), contents: "Stuff" }),
  container({
    code: "LDI-3", name: "Workshop", campId: "long-drop-inn", size: 6, storage: "danis", yearsActive: 0, lastUsed: undefined,
    verification: "new", claim: null, yearStatus: "not_attending", photos: photos("Front with code", "Side"),
  }),
  container({ code: "VV-1", name: "Art crate", campId: "vuurvlieg", size: 6, storage: "danis", yearsActive: 1, contents: "Sculpture parts, scaffolding" }),
  container({ code: "SPS-1", name: "Saloon", campId: "stofpad", size: 6, storage: "quagga", yearsActive: 2, verification: "migrated", claim: "unclaimed", yearStatus: "not_attending", photos: photos("Front with code") }),
  container({ code: "SPS-2", name: "Stage", campId: "stofpad", size: 12, storage: "danis", yearsActive: 1, verification: "migrated", claim: "unclaimed", yearStatus: "not_attending", photos: {} }),
];

const drivers: Driver[] = [
  { id: "jabu", name: PEOPLE.jabu.name, phone: PEOPLE.jabu.phone, company: "LosKop Transport", convoy: "Convoy 1", account: "active" },
  { id: "convoy-2", name: "driver2@example.com", phone: "+27 00 000 0012", company: "LosKop Transport", convoy: "Convoy 2", account: "invited" },
];

const edition: Edition = {
  year: YEAR,
  pricesConfirmed: false,
  paymentMode: "gateway",
  requestsOpen: "Tue 9 Feb",
  deadline: "Fri 12 Mar",
  respondBy: "Sat 20 Mar, 18:00",
  contentsRequired: true,
  confirmedAndNotified: false,
};

export const STORAGE_KEY = "ab-container-demo-v1";

export function seed(): State {
  return {
    version: 1,
    scenario: "setup",
    clock: { day: "Thu 14 Jan", minutes: 9 * 60 },
    phase: "setup",
    edition: structuredClone(edition),
    camps: structuredClone(camps),
    containers: structuredClone(containers),
    slots: makeSlots(),
    requests: [],
    drivers: structuredClone(drivers),
    runs: [],
    issues: [],
    emails: [],
    ready: {},
    devices: {
      cp: { online: true, saved: false, lastSync: null, queue: [], snapshot: null },
      driver: { online: true, saved: false, lastSync: null, queue: [], snapshot: null },
      lead: { online: true, saved: false, lastSync: null, queue: [], snapshot: null },
    },
    draft: null,
    activeCampId: "camp-404",
    migration: { step: "committed", emailsSent: false },
    log: [],
    seq: 1,
    demo: { auth: "ab", theme: "light" },
  };
}
