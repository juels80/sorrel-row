import { test as base, expect, type Page } from "@playwright/test";
import { Pool } from "pg";
import { ADMIN_PASSWORD, DATABASE_URL, SITE } from "./settings";

export { expect };

const pool = new Pool({ connectionString: DATABASE_URL, max: 1, allowExitOnIdle: true });

/** Runs SQL on the tests' own database. */
export async function sql<Row = Record<string, unknown>>(query: string, values: unknown[] = []) {
  return (await pool.query(query, values)).rows as Row[];
}

/** Every test starts with nothing saved, and fails if the browser reports an error. */
export const test = base.extend<{ cleanStart: void }>({
  cleanStart: [
    async ({ page }, runTest) => {
      await sql("truncate bookings, enquiries, gift_cards, rate_limits");
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await runTest();
      expect(errors, "errors in the browser").toEqual([]);
    },
    { auto: true },
  ],
});

export async function fillContact(page: Page, name = "Test Guest", phone = "555 010 0199") {
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Phone").fill(phone);
}

export async function signIn(page: Page, password = ADMIN_PASSWORD) {
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/**
 * Does `press`, which submits a form, and returns a way to send that same request again without the page: with
 * changes, or as another visitor. Anyone could do this to the live site, so the server has to cope with it.
 */
export async function captureForm(page: Page, press: () => Promise<void>) {
  const sent = page.waitForRequest((r) => r.method() === "POST" && Boolean(r.headers()["next-action"]));
  await press();
  const request = await sent;
  await request.response();
  const url = request.url();
  const body = request.postData() ?? "";
  const { "next-action": action, "content-type": type } = request.headers();

  return async (changes: Record<string, unknown> = {}, visitor = "10.0.0.2") => {
    // The booking, enquiry and gift forms send one object. Sign-in sends form data, which is repeated as it is.
    const changed = type.startsWith("multipart/") ? body : JSON.stringify([{ ...JSON.parse(body)[0], ...changes }]);
    const response = await fetch(url, {
      method: "POST",
      body: changed,
      headers: { "next-action": action, "content-type": type, accept: "text/x-component", origin: SITE, "x-forwarded-for": visitor },
    });
    return response.text();
  };
}

export const saved = (reply: string) => reply.includes('"ok":true');
export const tooMany = (reply: string) => reply.includes("Too many tries");

/** Sends the same request many times at once. */
export const atOnce = (times: number, send: () => Promise<string>) => Promise.all(Array.from({ length: times }, send));
