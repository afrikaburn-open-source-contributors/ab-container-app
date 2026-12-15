/* Price rules from docs/requirements/scope/02-data-model.md §Pricing rules and its worked example.
   Every figure is a 2026 figure from scope/migration/base44-schema.md §Pricing (open question Q13).
   Amounts are in cents. */

import type { Size, StorageId } from "./types.ts";

/** One transport leg between a storage location and the event, by size. The 2026 list has the same price
    each direction: "[yard] → Quaggafontein" to the event, "Event Site → [yard]" back. */
export const LEG: Record<StorageId, Record<Size, number>> = {
  quagga: { 6: 300_000, 12: 400_000 },
  danis: { 6: 400_000, 12: 700_000 },
  capetown: { 6: 1_600_000, 12: 2_000_000 },
};

/** Storage for the next year at the post-event location. Cape Town is the camp's own storage. */
export const STORAGE_YEAR: Record<StorageId, Record<Size, number>> = {
  quagga: { 6: 0, 12: 0 },
  danis: { 6: 300_000, 12: 420_000 },
  capetown: { 6: 0, 12: 0 },
};

export const ADMIN_FEE_PER_LEG = 50_000;
export const SURCHARGE_RATE = 0.05;
export const CARD_FEE_RATE = 0.034;

export interface LinePrice {
  toEvent: number;
  fromEvent: number;
  admin: number;
  surcharge: number;
  storage: number;
  total: number;
}

export function linePrice(size: Size, from: StorageId, to: StorageId): LinePrice {
  const toEvent = LEG[from][size];
  const fromEvent = LEG[to][size];
  const admin = 2 * ADMIN_FEE_PER_LEG;
  const surcharge = Math.round((toEvent + fromEvent) * SURCHARGE_RATE);
  const storage = STORAGE_YEAR[to][size];
  return { toEvent, fromEvent, admin, surcharge, storage, total: toEvent + fromEvent + admin + surcharge + storage };
}

export function cardFee(total: number): number {
  return Math.round(total * CARD_FEE_RATE);
}

/** What a 6 m container costs there and back to the same place: the "What camps will see" box. */
export function roundTrip6(location: StorageId): number {
  return linePrice(6, location, location).total;
}
