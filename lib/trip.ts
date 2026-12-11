"use client";

import type { ISODate } from "./date";

/** The trip a visitor is planning, carried from the catalog into a property page. */
export type Trip = { from: ISODate | null; to: ISODate | null; guests: number };

const KEY = "rentado:trip";

export function saveTrip(trip: Trip) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trip));
  } catch {}
}

export function loadTrip(): Trip | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Trip) : null;
  } catch {
    return null;
  }
}
