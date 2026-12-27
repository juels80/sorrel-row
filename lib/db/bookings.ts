import "server-only";
import { asc, eq, gte, inArray } from "drizzle-orm";
import { BOOKING_NIGHTS, nextOpenDates, restaurantToday, type Night } from "../booking";
import { getDb } from "./client";
import { bookings } from "./schema";

/** The nights guests can book, and which tables are taken on each. Read fresh on every visit. */
export async function getNights(): Promise<Night[]> {
  const dates = nextOpenDates(restaurantToday(), BOOKING_NIGHTS);
  const url = process.env.DATABASE_URL;
  const taken = url
    ? await getDb(url)
        .select({ date: bookings.date, tableId: bookings.tableId })
        .from(bookings)
        .where(inArray(bookings.date, dates))
    : [];
  return dates.map((date) => ({ date, takenTables: taken.filter((b) => b.date === date).map((b) => b.tableId) }));
}

/** Saves the booking, or returns false if someone else already has that table that night. */
export async function saveBooking(booking: Omit<typeof bookings.$inferInsert, "id" | "createdAt">) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set, so bookings can't be saved.");
  // The database allows one booking per table per night, so two guests asking at once can't both get it.
  const saved = await getDb(url)
    .insert(bookings)
    .values(booking)
    .onConflictDoNothing({ target: [bookings.date, bookings.tableId] })
    .returning({ id: bookings.id });
  return saved.length > 0;
}

/** Bookings from tonight on, with guests' contact details. Check isOwner() before calling this. */
export async function getUpcomingBookings() {
  const url = process.env.DATABASE_URL;
  if (!url) return [];
  return getDb(url)
    .select()
    .from(bookings)
    .where(gte(bookings.date, restaurantToday()))
    .orderBy(asc(bookings.date), asc(bookings.tableId));
}

/** Check isOwner() before calling this. */
export async function deleteBooking(id: number) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  await getDb(url).delete(bookings).where(eq(bookings.id, id));
}
