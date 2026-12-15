/* The demo's data model. It follows the four separate tracks in
   docs/requirements/scope/03-status-rules.md (year status, slot state, delivery stage,
   payment status) plus the edition phase. Everything lives in the browser; nothing is saved
   on a server. */

export type Role = "lead" | "cp" | "driver" | "coord";

export type Phase = "setup" | "requests_open" | "assignment" | "operations" | "post_event" | "closed";

export type StorageId = "quagga" | "danis" | "capetown";
export type Size = 6 | 12;

export type YearStatus = "not_attending" | "confirmed";

export type SlotState =
  | "draft"
  | "requested"
  | "proposed"
  | "unassigned"
  | "offered"
  | "confirmed"
  | "change_requested"
  | "cancelled";

export type Stage =
  | "at_origin"
  | "to_quagga"
  | "at_quagga"
  | "to_site"
  | "at_drop_off"
  | "delivered"
  | "awaiting_collection"
  | "to_storage"
  | "returned";

export type PaymentStatus = "unpaid" | "part_paid" | "paid" | "part_refunded" | "refunded";

export type PaymentMode = "gateway" | "tracked";

export interface Member {
  name: string;
  email: string;
  role: "lead" | "alternate";
  status: "active" | "invited";
  invitedOn?: string;
}

export interface Camp {
  id: string;
  name: string;
  kind: "Theme camp" | "Artwork" | "Mutant vehicle";
  registration: "Approved" | "Pending review";
  erf?: string;
  mapPos?: string;
  members: Member[];
  /** Migrated from Base44 and not yet claimed by anyone (07 §7.5). */
  unclaimed?: boolean;
  /** The 2026 contact who gets the claim email. */
  claimContact?: { name: string; email: string };
}

export interface PhotoSet {
  [label: string]: boolean;
}

export interface Container {
  code: string;
  name: string;
  campId: string;
  size: Size;
  storage: StorageId;
  goodStanding: boolean;
  yearsActive: number;
  lastUsed?: number;
  verification: "new" | "verified" | "flagged" | "migrated";
  claim: "claimed" | "unclaimed" | null;
  yearStatus: YearStatus;
  photos: PhotoSet;
  contents: string;
  history: { year: number; slot: string; returnedTo: string }[];
  standing?: { status: "pending" | "approved" | "declined"; note: string };
  notOurs?: { reason: string; detail: string };
  archived?: boolean;
  /** Marked packed for collection after the event (decision 021). */
  packed?: { at: string; synced: boolean };
}

export interface Slot {
  id: string;
  day: string;
  start: string;
  end: string;
  capacity: number;
}

export interface Proof {
  photo: boolean;
  signature: boolean;
  signedBy: string;
  deviceTime: string;
  syncedAt: string;
  override?: string;
}

export interface Line {
  code: string;
  postStorage: StorageId;
  priority: string;
  contents: string;
  preferredSlotId: string | null;
  slotId: string | null;
  slotState: SlotState;
  stage: Stage | null;
  /** Time the stage happened (device time), and when it reached the server. */
  stageAt?: string;
  stageSyncedAt?: string;
  pinned?: boolean;
  held?: boolean;
  flag?: { reason: string; note: string; notified: boolean };
  proof?: Proof;
  /** Set when the coordinator overrode the stage by hand (05 §5.6). */
  override?: { stage: Stage; reason: string; at: string };
  /** True once a coordinator moved it by hand or it got another slot than it asked for. */
  moved?: boolean;
}

export interface Payment {
  kind: "payment" | "refund";
  amount: number;
  method: string;
  reference: string;
  date: string;
}

export interface ChangeRequest {
  slot?: string | null;
  collectionPerson?: boolean;
  storage?: boolean;
  cancel?: boolean;
  other?: boolean;
  note: string;
  sentAt: string;
  status: "open" | "approved" | "denied" | "offered";
}

export interface CollectionPerson {
  name: string;
  email: string;
  phone: string;
  self: boolean;
  account: "invited" | "active";
}

export interface TransportRequest {
  ref: string;
  campId: string;
  lines: Line[];
  anySlot: boolean;
  split: boolean;
  cp: CollectionPerson;
  submittedAt: string;
  submittedOrder: number;
  /** Price snapshot in cents, taken when submitted (requirements §Money). */
  total: number;
  cardFee: number;
  payments: Payment[];
  respondBy?: string;
  offerReason?: string;
  change?: ChangeRequest;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  company: string;
  convoy: string;
  account: "active" | "invited";
}

export interface Run {
  id: string;
  kind: "staging" | "delivery" | "collection";
  label: string;
  date: string;
  window: string;
  driverId: string;
  slotId?: string;
  /** Delivery runs: the convoy that drives it. A run never carries more than CONVOY_UNITS. */
  convoy?: string;
  codes: string[];
  destination?: StorageId;
  /** When this driver last synced at the gate, as the server saw it. */
  lastSync?: string;
}

export interface Issue {
  id: string;
  type: string;
  code: string;
  raisedBy: "Driver" | "Collection person" | "System" | "Coordinator";
  time: string;
  syncedAt?: string;
  status: "open" | "in_progress" | "resolved";
  note: string;
}

export interface Email {
  id: number;
  code: string;
  to: string;
  subject: string;
  body: string;
  at: string;
}

export type QueuedAction =
  | { id: number; kind: "ready"; campId: string; deviceTime: string }
  | { id: number; kind: "problem"; code: string; type: string; note: string; deviceTime: string }
  | { id: number; kind: "stage"; runId: string; code: string; stage: Stage; deviceTime: string; proof?: Omit<Proof, "deviceTime" | "syncedAt"> }
  | { id: number; kind: "issue"; runId: string; code: string; type: string; note: string; deviceTime: string; backToQuagga: boolean }
  | { id: number; kind: "packed"; code: string; deviceTime: string; locked: boolean };

/** What a phone on site saved the last time it had signal. Screens read this, not the live server. */
export interface DeviceSnapshot {
  at: string;
  stages: Record<string, { stage: Stage | null; at?: string }>;
  ready: Record<string, string | undefined>;
}

export type DeviceId = "cp" | "driver" | "lead";

export interface Device {
  online: boolean;
  saved: boolean;
  lastSync: string | null;
  queue: QueuedAction[];
  snapshot: DeviceSnapshot | null;
}

export interface WizardDraft {
  campId: string;
  step: number;
  codes: string[];
  details: Record<string, { postStorage: StorageId; priority: string; contents: string }>;
  detailIndex: number;
  preferredSlotId: string | null;
  anySlot: boolean;
  split: boolean;
  perContainerSlot: Record<string, string>;
  cp: CollectionPerson;
  termsTransport: boolean;
  termsQuagga: boolean;
  paymentFailed: boolean;
}

export interface Edition {
  year: number;
  pricesConfirmed: boolean;
  paymentMode: PaymentMode;
  requestsOpen: string;
  deadline: string;
  respondBy: string;
  contentsRequired: boolean;
  confirmedAndNotified: boolean;
}

export interface Clock {
  day: string;
  minutes: number;
}

export interface State {
  version: number;
  scenario: string;
  clock: Clock;
  phase: Phase;
  edition: Edition;
  camps: Camp[];
  containers: Container[];
  slots: Slot[];
  requests: TransportRequest[];
  drivers: Driver[];
  runs: Run[];
  issues: Issue[];
  emails: Email[];
  /** Ready-to-receive signals that reached the server, per camp (06 §6.2). */
  ready: Record<string, { at: string; syncedAt: string; byHand?: boolean }>;
  devices: Record<DeviceId, Device>;
  draft: WizardDraft | null;
  activeCampId: string;
  migration: { step: "upload" | "dryrun" | "committed"; emailsSent: boolean };
  log: { at: string; who: string; what: string }[];
  seq: number;
  demo: { auth: "ab" | "both" | "standalone"; theme: "light" | "dark" };
}
