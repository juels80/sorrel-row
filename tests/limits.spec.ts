import { atOnce, captureForm, expect, fillContact, saved, signIn, sql, test, tooMany } from "./helpers";
import { ADMIN_PASSWORD } from "./settings";

const endTheWait = () => sql("update rate_limits set resets_at = now() - interval '1 second'");

test("a visitor can send 5 enquiries an hour, even all at once", async ({ page }) => {
  await page.goto("/private");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: "Send enquiry" }).click());

  const replies = await atOnce(12, () => again());
  expect(replies.filter(saved)).toHaveLength(5);
  expect(replies.filter(tooMany)).toHaveLength(7);
  expect(saved(await again({}, "10.0.0.3")), "another visitor").toBe(true);

  await endTheWait();
  expect(saved(await again()), "after the wait").toBe(true);
  expect(await sql("select 1 from rate_limits"), "finished counts are cleared out").toHaveLength(1);
});

test("one IPv6 connection counts as one visitor", async ({ page }) => {
  await page.goto("/private");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: "Send enquiry" }).click());
  for (let i = 1; i <= 5; i++) expect(saved(await again({}, `2001:db8:1:2::${i}`))).toBe(true);
  expect(tooMany(await again({}, "2001:db8:1:2:ffff:1:2:3"))).toBe(true);
  expect(saved(await again({}, "2001:db8:1:3::1"))).toBe(true);
});

test("addresses are never stored as they are", async ({ page }) => {
  await page.goto("/private");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: "Send enquiry" }).click());
  await again({}, "203.0.113.7");
  const rows = await sql<{ key: string }>("select key from rate_limits");
  expect(rows).toHaveLength(2);
  for (const { key } of rows) expect(key).toMatch(/^enquiry:[\w-]{43}$/);
});

test("a visitor can book 5 tables an hour", async ({ page }) => {
  await page.goto("/reserve");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: "Request this table" }).click());
  for (const tableId of [2, 3, 4, 5, 6]) expect(saved(await again({ tableId }))).toBe(true);
  expect(tooMany(await again({ tableId: 7 }))).toBe(true);
  expect(await sql("select 1 from bookings where table_id = 7")).toHaveLength(0);
});

test("a visitor can make 5 gift cards an hour, and is told how long to wait", async ({ page }) => {
  await page.goto("/gifts");
  await page.getByLabel("From", { exact: true }).fill("Test Guest");
  for (let i = 0; i < 5; i++) {
    await page.getByLabel("To", { exact: true }).fill("Test Friend");
    await page.getByRole("button", { name: "Create gift card" }).click();
    await page.getByRole("button", { name: "Design another card" }).click();
  }
  await page.getByLabel("To", { exact: true }).fill("Test Friend");
  await page.getByRole("button", { name: "Create gift card" }).click();
  await expect(page.getByText(/Too many tries\. Please wait (59|60) minutes and try again\./)).toBeVisible();
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("Test Friend");
  expect(await sql("select 1 from gift_cards")).toHaveLength(5);
});

test("10 wrong passwords block even the right one, until the wait ends", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": "10.0.0.2" });
  await page.goto("/admin");
  const again = await captureForm(page, () => signIn(page, "not-the-right-password"));
  const replies = await atOnce(12, () => again());
  expect(replies.filter((reply) => reply.includes("password isn’t right"))).toHaveLength(9);

  await signIn(page, ADMIN_PASSWORD);
  await expect(page.getByText(/Too many tries\. Please wait 1[45] minutes/)).toBeVisible();

  await endTheWait();
  await signIn(page, ADMIN_PASSWORD);
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  expect(await sql("select 1 from rate_limits"), "signing in clears the count").toHaveLength(0);
});
