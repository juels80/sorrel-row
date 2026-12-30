import "server-only";
import { desc, eq } from "drizzle-orm";
import { requireDb } from "./client";
import { enquiries } from "./schema";

export async function saveEnquiry(enquiry: Omit<typeof enquiries.$inferInsert, "id" | "createdAt">) {
  await requireDb().insert(enquiries).values(enquiry);
}

/** Newest first, with guests' contact details. Check isOwner() before calling this. */
export async function getEnquiries() {
  if (!process.env.DATABASE_URL) return [];
  return requireDb().select().from(enquiries).orderBy(desc(enquiries.createdAt), desc(enquiries.id));
}

/** Check isOwner() before calling this. */
export async function deleteEnquiry(id: number) {
  await requireDb().delete(enquiries).where(eq(enquiries.id, id));
}
