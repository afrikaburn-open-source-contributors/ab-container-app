/* Small formatting helpers. Money is kept in whole cents everywhere (requirements: Money). */

import type { Clock, StorageId } from "./types.ts";

/** "R 27 200", or "R 28 124.80" when there are cents. Spaces group thousands, as in the wireframes. */
export function rand(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const part = abs % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${negative ? "−" : ""}R ${grouped}${part ? "." + String(part).padStart(2, "0") : ""}`;
}

export const STORAGE_NAMES: Record<StorageId, string> = {
  quagga: "Quaggafontein",
  danis: "Dani's Yard",
  capetown: "Cape Town, own storage",
};

export const STORAGE_SHORT: Record<StorageId, string> = {
  quagga: "Quagga",
  danis: "Dani's Yard",
  capetown: "Cape Town",
};

export function hhmm(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** "Tue 27 Apr, 08:52" */
export function stamp(clock: Clock): string {
  return `${clock.day}, ${hhmm(clock.minutes)}`;
}

/** Only the time when it's today, otherwise day and time. */
export function shortStamp(at: string | undefined, today: string): string {
  if (!at) return "";
  const [day, time] = at.split(", ");
  return day === today && time ? time : at;
}

export function plural(n: number, one: string, many = one + "s"): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Masks an email the way claim screens show it: s***@example.com */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  return `${user.slice(0, 1)}***@${domain}`;
}
