"use client";

import { useSyncExternalStore } from "react";

/** Calendar dates are plain local `YYYY-MM-DD` strings: no timezones, no drift. */
export type ISODate = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function toISO(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISO(iso: ISODate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: ISODate, n: number): ISODate {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function nightsBetween(a: ISODate, b: ISODate): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86_400_000);
}

/** Every night from `from` (inclusive) to `to` (exclusive). */
export function nightsOf(from: ISODate, to: ISODate): ISODate[] {
  const out: ISODate[] = [];
  for (let d = from; d < to; d = addDays(d, 1)) out.push(d);
  return out;
}

export function blockedSet(today: ISODate, offsets: number[]): Set<ISODate> {
  return new Set(offsets.map((o) => addDays(today, o)));
}

export function rangeIsFree(from: ISODate, to: ISODate, blocked: Set<ISODate>) {
  return nightsOf(from, to).every((d) => !blocked.has(d));
}

const short = new Intl.DateTimeFormat("es-UY", { day: "numeric", month: "short" });
const long = new Intl.DateTimeFormat("es-UY", { weekday: "long", day: "numeric", month: "long" });
const monthFmt = new Intl.DateTimeFormat("es-UY", { month: "long", year: "numeric" });

const clean = (s: string) => s.replace(".", "");

export const formatShort = (iso: ISODate) => clean(short.format(fromISO(iso)));
export const formatLong = (iso: ISODate) => long.format(fromISO(iso));
export const formatMonth = (y: number, m: number) => {
  const s = monthFmt.format(new Date(y, m, 1)).replace(" de ", " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const weekdays = ["L", "M", "X", "J", "V", "S", "D"];

/** Monday-first grid of a month, padded with nulls. */
export function monthGrid(y: number, m: number): (ISODate | null)[] {
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (ISODate | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(toISO(new Date(y, m, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

const subscribe = () => () => {};

/**
 * Today's date, read only on the client. On the server (and during hydration) it is
 * `null`, so prerendering never depends on the current time.
 */
export function useToday(): ISODate | null {
  return useSyncExternalStore(
    subscribe,
    () => toISO(new Date()),
    () => null,
  );
}

type Currency = "USD";

// Dollars the Uruguayan way: "US$ 1.240".
const usd = new Intl.NumberFormat("es-UY", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const formatters: Record<Currency, (n: number) => string> = {
  USD: (n: number) => usd.format(n),
};

/** A stable formatter per currency (safe to pass as a prop or dependency). */
export const money = (currency: Currency) => formatters[currency];
