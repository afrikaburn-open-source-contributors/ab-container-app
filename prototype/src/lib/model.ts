/* Read-only helpers over the state: lookups, the derived payment status and the camp-facing labels
   from docs/requirements/scope/03-status-rules.md. */

import { STORAGE_SHORT } from "./format.ts";
import { PRIORITY_REASONS } from "./seed.ts";
import type {
  Camp, Container, Line, PaymentStatus, Phase, Size, Slot, Stage, State, StorageId, TransportRequest,
} from "./types.ts";

export const units = (size: Size): number => (size === 12 ? 2 : 1);

/** Where a container goes after the event unless the camp picks another place. Only a container in good
    standing may stay at Quagga (decision 016), so the rest default to Dani's Yard. */
export const defaultPostStorage = (c: { storage: StorageId; goodStanding: boolean }): StorageId =>
  c.storage === "quagga" && !c.goodStanding ? "danis" : c.storage;

/** The post-event place a request may keep: Quagga only for a container in good standing. */
export const allowedPostStorage = (c: { storage: StorageId; goodStanding: boolean }, wanted: StorageId): StorageId =>
  wanted === "quagga" && !c.goodStanding ? "danis" : wanted;

export const PHASES: { id: Phase; label: string }[] = [
  { id: "setup", label: "Setup" },
  { id: "requests_open", label: "Requests" },
  { id: "assignment", label: "Assignment" },
  { id: "operations", label: "Operations" },
  { id: "post_event", label: "Post-event" },
  { id: "closed", label: "Closed" },
];

export const phaseIndex = (p: Phase): number => PHASES.findIndex((x) => x.id === p);

export function getContainer(s: State, code: string): Container | undefined {
  return s.containers.find((c) => c.code === code);
}

export function getCamp(s: State, id: string): Camp | undefined {
  return s.camps.find((c) => c.id === id);
}

export function getSlot(s: State, id: string | null | undefined): Slot | undefined {
  return id ? s.slots.find((x) => x.id === id) : undefined;
}

export function slotLabel(slot: Slot | undefined, withDay = true): string {
  if (!slot) return "Not assigned";
  return withDay ? `${slot.day} · ${slot.start}–${slot.end}` : `${slot.start}–${slot.end}`;
}

export function slotShort(slot: Slot | undefined): string {
  return slot ? `${slot.day.slice(0, 3)} ${slot.start}` : "–";
}

/** The request a container is on this year, ignoring cancelled lines. */
export function requestFor(s: State, code: string): { req: TransportRequest; line: Line } | undefined {
  for (const req of s.requests) {
    const line = req.lines.find((l) => l.code === code && l.slotState !== "cancelled");
    if (line) return { req, line };
  }
  return undefined;
}

export function getRequest(s: State, ref: string): TransportRequest | undefined {
  return s.requests.find((r) => r.ref === ref);
}

export function campRequests(s: State, campId: string): TransportRequest[] {
  return s.requests.filter((r) => r.campId === campId && r.lines.some((l) => l.slotState !== "cancelled"));
}

export function payable(req: TransportRequest): number {
  return req.total + req.cardFee;
}

export function paidNet(req: TransportRequest): number {
  return req.payments.reduce((sum, p) => sum + (p.kind === "payment" ? p.amount : -p.amount), 0);
}

export function paymentStatus(req: TransportRequest): PaymentStatus {
  const paid = req.payments.filter((p) => p.kind === "payment").reduce((a, p) => a + p.amount, 0);
  const refunded = req.payments.filter((p) => p.kind === "refund").reduce((a, p) => a + p.amount, 0);
  if (refunded > 0) return paid - refunded <= 0 ? "refunded" : "part_refunded";
  if (paid <= 0) return "unpaid";
  return paid >= payable(req) ? "paid" : "part_paid";
}

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  part_paid: "Part paid",
  paid: "Paid",
  part_refunded: "Part refunded",
  refunded: "Refunded",
};

/** Paid in full (decision 009). A part refund keeps a request paid only if it was paid in full first, for
    example money back for one cancelled container; a refund on a part payment doesn't make it paid. */
export const isPaid = (req: TransportRequest): boolean => {
  const st = paymentStatus(req);
  const paid = req.payments.filter((p) => p.kind === "payment").reduce((a, p) => a + p.amount, 0);
  return st === "paid" || (st === "part_refunded" && paid >= payable(req));
};

export type Tone = "success" | "warning" | "danger" | "info" | "outline" | "";

export const STAGE_LABEL: Record<Stage, string> = {
  at_origin: "On its way to Quagga",
  to_quagga: "On its way to Quagga",
  at_quagga: "Ready at Quagga",
  to_site: "On its way to your ERF",
  at_drop_off: "At your ERF",
  delivered: "Delivered",
  awaiting_collection: "Waiting for collection",
  to_storage: "On its way to storage",
  returned: "Back in storage",
};

/** Internal names the coordinator sees on the day board. */
export const STAGE_COORD: Record<Stage, string> = {
  at_origin: "At yard",
  to_quagga: "On its way to Quagga",
  at_quagga: "At Quagga",
  to_site: "On the way",
  at_drop_off: "At drop-off",
  delivered: "Delivered",
  awaiting_collection: "Waiting for collection",
  to_storage: "On its way to storage",
  returned: "Back in storage",
};

export const STAGE_TONE: Record<Stage, Tone> = {
  at_origin: "outline",
  to_quagga: "info",
  at_quagga: "success",
  to_site: "info",
  at_drop_off: "info",
  delivered: "success",
  awaiting_collection: "warning",
  to_storage: "info",
  returned: "success",
};

/** The one label a camp sees for a container this year (03 §Camp-facing labels). */
export function campStatus(s: State, c: Container): { text: string; tone: Tone; asOf?: string } {
  const found = requestFor(s, c.code);
  if (!found) {
    if (c.yearStatus === "confirmed") return { text: `Confirmed for ${s.edition.year}`, tone: "info" };
    return { text: "Not confirmed", tone: "outline" };
  }
  const { req, line } = found;
  if (line.stage) {
    const time = line.stageAt?.split(", ")[1];
    let text = STAGE_LABEL[line.stage];
    if (line.stage === "delivered" && time) text += ` · ${time}`;
    if (line.stage === "returned") text += ` · ${STORAGE_SHORT[line.postStorage]}`;
    if (line.stage === "awaiting_collection" && c.packed) text = "Packed, waiting for collection";
    return { text, tone: STAGE_TONE[line.stage], asOf: line.stageSyncedAt };
  }
  switch (line.slotState) {
    case "draft":
      return { text: "Draft request", tone: "outline" };
    case "offered":
      return { text: `Slot offered · respond by ${req.respondBy ?? s.edition.respondBy}`, tone: "warning" };
    case "confirmed":
      return { text: `Slot confirmed · ${slotShort(getSlot(s, line.slotId))}`, tone: "success" };
    case "change_requested":
      return { text: "Change requested", tone: "warning" };
    default: {
      const paid = isPaid(req);
      return { text: `Requested · ${paid ? "paid" : "unpaid"}`, tone: paid ? "info" : "warning" };
    }
  }
}

export function usedUnits(s: State, slotId: string, except?: string): number {
  let used = 0;
  for (const req of s.requests) {
    for (const line of req.lines) {
      if (line.slotId !== slotId || line.code === except) continue;
      if (line.slotState === "cancelled" || line.slotState === "unassigned" || line.slotState === "draft") continue;
      const c = getContainer(s, line.code);
      if (c) used += units(c.size);
    }
  }
  return used;
}

/** Units requested for each slot by preference, for the demand heatmap. */
export function demandUnits(s: State, slotId: string): number {
  let used = 0;
  for (const req of s.requests) {
    for (const line of req.lines) {
      if (line.slotState === "cancelled" || line.preferredSlotId !== slotId) continue;
      const c = getContainer(s, line.code);
      if (c) used += units(c.size);
    }
  }
  return used;
}

export function codeTaken(s: State, code: string): boolean {
  return s.containers.some((c) => c.code.toUpperCase() === code.toUpperCase());
}

/** Camps a person leads or helps with. */
export function campsFor(s: State, email: string): Camp[] {
  return s.camps.filter((c) => c.members.some((m) => m.email === email && m.status === "active"));
}

export function allLines(s: State): { req: TransportRequest; line: Line; c: Container; camp: Camp }[] {
  const out: { req: TransportRequest; line: Line; c: Container; camp: Camp }[] = [];
  for (const req of s.requests) {
    const camp = getCamp(s, req.campId);
    for (const line of req.lines) {
      const c = getContainer(s, line.code);
      if (c && camp && line.slotState !== "cancelled" && line.slotState !== "draft") out.push({ req, line, c, camp });
    }
  }
  return out;
}

export const priorityWeight = (reason: string): number =>
  PRIORITY_REASONS.find((p) => p.label === reason)?.weight ?? 1;

export function weekMinutes(slot: Slot, days: string[]): number {
  const [h, m] = slot.start.split(":").map(Number);
  return days.indexOf(slot.day) * 1440 + h * 60 + m;
}

export function leadEmails(camp: Camp | undefined): string[] {
  return camp ? camp.members.filter((m) => m.status === "active").map((m) => m.email) : [];
}

export const codePrefix = (code: string): string => code.split("-")[0];
