"use server";

import { refresh } from "next/cache";
import { BOOKING_NIGHTS, diningTables, nextOpenDates, pairings, restaurantToday, type Pairing } from "@/lib/booking";
import { checkContact, type ContactErrors } from "@/lib/contact";
import { saveBooking } from "@/lib/db/bookings";

export type BookingRequest = {
  date: string;
  tableId: number;
  party: number;
  pairing: Pairing;
  name: string;
  phone: string;
  requests: string;
};

export type BookingResult = { ok: true } | { ok: false; errors?: ContactErrors; message?: string };

/** Anyone can call this directly, not only through the form, so everything is checked again here. */
export async function requestTable(request: BookingRequest): Promise<BookingResult> {
  const { date, tableId, party, pairing } = request;
  const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const name = text(request.name, 80);
  const phone = text(request.phone, 80);
  const requests = text(request.requests, 200);

  const errors = checkContact(name, phone);
  if (Object.keys(errors).length) return { ok: false, errors };

  const table = diningTables.find((t) => t.id === tableId);
  const valid =
    table &&
    Number.isInteger(party) &&
    party >= 1 &&
    party <= table.chairs &&
    pairings.some((p) => p.id === pairing) &&
    nextOpenDates(restaurantToday(), BOOKING_NIGHTS).includes(date);
  if (!valid) {
    refresh();
    return { ok: false, message: "That table can’t be booked for that evening. Please choose again." };
  }

  try {
    const saved = await saveBooking({ date, tableId, party, pairing, name, phone, requests });
    refresh(); // Sends the page the latest free tables.
    return saved ? { ok: true } : { ok: false, message: "Someone just took that table. Please choose another." };
  } catch (error) {
    // Only the cause is logged: the full error would include the guest's name and phone number.
    const cause = error instanceof Error ? (error.cause ?? error) : error;
    console.error("Booking not saved:", cause instanceof Error ? cause.message : "unknown error");
    return { ok: false, message: "We couldn’t save your request. Please try again in a moment." };
  }
}
