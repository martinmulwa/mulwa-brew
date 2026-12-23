/**
 * Mulwa Brews — Table Reservation Helpers
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

export interface ReservationInput {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly date: string;
  readonly time: string;
  readonly guests: number;
  readonly area: 'Main Bar' | 'Garden Patio' | 'Lounge Booth';
  readonly note: string;
}

export interface ReservationRecord extends ReservationInput {
  readonly code: string;
  readonly createdAt: string;
}

const STORAGE_KEY = 'mulwa-brews-reservations-v1';

export function validateReservation(input: ReservationInput): string | null {
  if (!input.name.trim()) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return 'Please enter a valid email address.';
  }
  if (input.guests < 1 || input.guests > 16) {
    return 'Party size must be between 1 and 16 guests.';
  }
  if (!input.date.trim()) return 'Please pick a date.';
  return null;
}

export function createReservationRecord(input: ReservationInput): ReservationRecord {
  const num = Math.floor(100 + Math.random() * 899);
  return {
    ...input,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    note: input.note.trim(),
    code: `KL-${num}`,
    createdAt: new Date().toISOString(),
  };
}

export function loadReservations(): ReservationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveReservation(record: ReservationRecord): ReservationRecord[] {
  const next = [record, ...loadReservations()].slice(0, 6);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions.
  }
  return next;
}
