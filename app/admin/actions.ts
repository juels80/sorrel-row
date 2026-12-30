"use server";

import { refresh } from "next/cache";
import { deleteBooking } from "@/lib/db/bookings";
import { causeOf } from "@/lib/db/client";
import { deleteEnquiry } from "@/lib/db/enquiries";
import { deleteGiftCard } from "@/lib/db/gift-cards";
import { clearTries, countTry } from "@/lib/db/limits";
import { endSession, isOwner, startSession } from "@/lib/session";

/** Returns a message if it didn't work. */
export async function signIn(_previous: string, data: FormData): Promise<string> {
  const password = data.get("password");
  try {
    // Counted before the password is checked, so sending many guesses at once doesn't help.
    const wait = await countTry("sign-in");
    if (wait) return wait;
    if (typeof password !== "string" || !(await startSession(password))) return "That password isn’t right.";
    await clearTries("sign-in");
    return "";
  } catch (error) {
    console.error("Sign-in not checked:", causeOf(error));
    return "We couldn’t sign you in. Please try again in a moment.";
  }
}

export async function signOut() {
  await endSession();
}

export async function cancelBooking(id: number): Promise<string> {
  return removeAsOwner(id, deleteBooking);
}

export async function removeEnquiry(id: number): Promise<string> {
  return removeAsOwner(id, deleteEnquiry);
}

export async function removeGiftCard(id: number): Promise<string> {
  return removeAsOwner(id, deleteGiftCard);
}

/** Returns a message if it didn't work. Anyone can call the actions above directly, so this checks who is asking. */
async function removeAsOwner(id: number, remove: (id: number) => Promise<void>): Promise<string> {
  if (!(await isOwner())) return "You’ve been signed out. Reload the page and sign in again.";
  if (!Number.isInteger(id)) return "That wasn’t found.";
  try {
    await remove(id);
  } catch {
    console.error("Not removed: the database didn't accept the change.");
    return "That didn’t work. Please try again in a moment.";
  }
  refresh();
  return "";
}
