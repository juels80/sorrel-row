import "server-only";
import { randomInt } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { requireDb } from "./client";
import { giftCards } from "./schema";

const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // Without the ones that look alike: I, L, O, 0 and 1.

/** Random enough that nobody can guess one, such as "SR-7KQM-X2WD". */
function newCode() {
  const four = () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
  return `SR-${four()}-${four()}`;
}

/** Saves the card and returns its code. */
export async function saveGiftCard(card: Omit<typeof giftCards.$inferInsert, "id" | "code" | "createdAt">) {
  const code = newCode();
  await requireDb().insert(giftCards).values({ ...card, code });
  return code;
}

/** Newest first, with their codes. Check isOwner() before calling this. */
export async function getGiftCards() {
  if (!process.env.DATABASE_URL) return [];
  return requireDb().select().from(giftCards).orderBy(desc(giftCards.createdAt), desc(giftCards.id));
}

/** Check isOwner() before calling this. */
export async function deleteGiftCard(id: number) {
  await requireDb().delete(giftCards).where(eq(giftCards.id, id));
}
