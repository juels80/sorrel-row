import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// One owner, one password: ADMIN_PASSWORD. Signing in sets a cookie holding an expiry time and a signature made with
// that password, so nobody can forge one, and changing the password signs everyone out.

const COOKIE = "owner";
const PATH = "/admin";
const DAYS = 7;
const MIN_LENGTH = 16;

/** Null when the password is missing or too short to be safe. Nobody can sign in then. */
function ownerPassword() {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= MIN_LENGTH ? password : null;
}

/** Compares without giving away, through timing, how much of a guess was right. */
function same(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

const sign = (expires: string, password: string) =>
  createHmac("sha256", password).update(`owner-session:${expires}`).digest("base64url");

/** Why nobody can sign in, or null if they can. Never includes the password or its length. */
export function signInProblem(): string | null {
  if (ownerPassword()) return null;
  if (process.env.ADMIN_PASSWORD) return `ADMIN_PASSWORD is set, but it is shorter than ${MIN_LENGTH} characters.`;
  // Names only, to catch a typo. This goes to the server log, not the page.
  const similar = Object.keys(process.env).filter((name) => /admin/i.test(name));
  console.warn("ADMIN_PASSWORD is not set. Similar names:", similar.map((name) => JSON.stringify(name)).join(", ") || "none");
  return "ADMIN_PASSWORD is not set for this deployment.";
}

export async function isOwner(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value;
  const password = ownerPassword();
  if (!value || !password) return false;
  const [expires, signature = ""] = value.split(".");
  return same(signature, sign(expires, password)) && Number(expires) > Date.now();
}

/** Returns false if the password is wrong. */
export async function startSession(guess: string): Promise<boolean> {
  const password = ownerPassword();
  if (!password || !same(guess, password)) return false;
  const expires = Date.now() + DAYS * 24 * 60 * 60 * 1000;
  (await cookies()).set(COOKIE, `${expires}.${sign(String(expires), password)}`, {
    path: PATH,
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  return true;
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: PATH });
}
