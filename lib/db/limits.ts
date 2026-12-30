import "server-only";
import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";
import { eq, lte, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { requireDb } from "./client";
import { rateLimits } from "./schema";

// How many times one visitor can do something before they have to wait.
// Counted in the database, because the live site can run as several copies that don't share memory.
const limits = {
  booking: { tries: 5, minutes: 60 },
  enquiry: { tries: 5, minutes: 60 },
  gift: { tries: 5, minutes: 60 },
  "sign-in": { tries: 10, minutes: 15 },
};

export type Limited = keyof typeof limits;

/**
 * Counts one try. Returns null if it's allowed, or a message saying how long to wait.
 * Throws if the database can't be reached, so nothing gets through uncounted.
 */
export async function countTry(what: Limited): Promise<string | null> {
  const { tries, minutes } = limits[what];
  const db = requireDb();
  const fresh = sql`now() + ${minutes} * interval '1 minute'`;
  const over = sql`${rateLimits.resetsAt} <= now()`;
  // One statement, so many tries at the same moment are still all counted.
  const [row] = await db
    .insert(rateLimits)
    .values({ key: await visitorKey(what), tries: 1, resetsAt: fresh })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        tries: sql`case when ${over} then 1 else ${rateLimits.tries} + 1 end`,
        resetsAt: sql`case when ${over} then ${fresh} else ${rateLimits.resetsAt} end`,
      },
    })
    .returning({ tries: rateLimits.tries, resetsAt: rateLimits.resetsAt });

  // A new count is a good moment to clear out finished ones, so the table stays small.
  if (row.tries === 1) await db.delete(rateLimits).where(lte(rateLimits.resetsAt, sql`now()`));
  if (row.tries <= tries) return null;

  const wait = Math.max(1, Math.ceil((row.resetsAt.getTime() - Date.now()) / 60_000));
  return `Too many tries. Please wait ${wait} minute${wait === 1 ? "" : "s"} and try again.`;
}

/** Forgets this visitor's tries, for when they turn out to be the owner. */
export async function clearTries(what: Limited) {
  await requireDb().delete(rateLimits).where(eq(rateLimits.key, await visitorKey(what)));
}

/** Who is asking, scrambled with a secret so the table never holds anyone's IP address. */
async function visitorKey(what: Limited) {
  // Vercel sets this header itself, so visitors can't make up an address there.
  const forwarded = (await headers()).get("x-forwarded-for") ?? "";
  const address = network(forwarded.split(",")[0].trim());
  return `${what}:${createHmac("sha256", process.env.DATABASE_URL ?? "").update(address).digest("base64url")}`;
}

/** One home connection gets a whole block of IPv6 addresses, so count the block (the first four groups) as one visitor. */
function network(address: string) {
  if (!isIPv6(address) || address.includes(".")) return address;
  const [start, end] = address.toLowerCase().split("::");
  const groups = start ? start.split(":") : [];
  if (end !== undefined) {
    const last = end ? end.split(":") : [];
    groups.push(...Array(8 - groups.length - last.length).fill("0"), ...last);
  }
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(":");
}
