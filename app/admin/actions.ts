"use server";

import { refresh } from "next/cache";
import { deleteBooking } from "@/lib/db/bookings";
import { endSession, isOwner, startSession } from "@/lib/session";

/** Returns a message if it didn't work. */
export async function signIn(_previous: string, data: FormData): Promise<string> {
  const password = data.get("password");
  const ok = typeof password === "string" && (await startSession(password));
  return ok ? "" : "That password isn’t right.";
}

export async function signOut() {
  await endSession();
}

/** Returns a message if it didn't work. Anyone can call this directly, so it checks who is asking. */
export async function cancelBooking(id: number): Promise<string> {
  if (!(await isOwner())) return "You’ve been signed out. Reload the page and sign in again.";
  if (!Number.isInteger(id)) return "That booking wasn’t found.";
  try {
    await deleteBooking(id);
  } catch {
    console.error("Booking not cancelled: the database didn't accept the change.");
    return "That didn’t work. Please try again in a moment.";
  }
  refresh();
  return "";
}
