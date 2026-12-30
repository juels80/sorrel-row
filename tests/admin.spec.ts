import { expect, signIn, sql, test } from "./helpers";

/** One of each, saved straight to the database. The date is far ahead, so it always counts as upcoming. */
async function addOneOfEach() {
  await sql("insert into bookings (date, table_id, party, pairing, name, phone) values ('2099-01-07', 1, 2, 'wine', 'Booked Guest', '555 010 0100')");
  await sql("insert into enquiries (guests, pairing, name, phone) values (10, 'wine', 'Enquiring Guest', '555 010 0101')");
  await sql(`insert into gift_cards (code, amount, dish, "to", "from") values ('SR-TEST-CARD', 330, 'Duck', 'Gifted Guest', 'A Friend')`);
}

test("nothing private is shown until the owner signs in", async ({ page }) => {
  await addOneOfEach();
  await page.goto("/admin");
  await expect(page.getByLabel("Password")).toBeVisible();
  const secrets = /Booked Guest|Enquiring Guest|Gifted Guest|SR-TEST-CARD|555 010/;
  expect(await page.content()).not.toMatch(secrets);

  await signIn(page, "not-the-right-password");
  await expect(page.getByText("That password isn’t right.")).toBeVisible();
  expect(await page.content()).not.toMatch(secrets);
});

test("a made-up session cookie doesn't work", async ({ page, context, baseURL }) => {
  await addOneOfEach();
  await context.addCookies([{ name: "owner", value: `${Date.now() + 1e9}.made-up`, url: `${baseURL}/admin` }]);
  await page.goto("/admin");
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("the owner sees everything, and can sign out", async ({ page }) => {
  await addOneOfEach();
  await page.goto("/admin");
  await signIn(page);
  await expect(page.getByText("1 upcoming booking")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Booked Guest" })).toBeVisible();
  await expect(page.getByText("10 guests, about $3,200")).toBeVisible();
  await expect(page.getByText("SR-TEST-CARD")).toBeVisible();
  await expect(page.getByText("For Gifted Guest, from A Friend")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByText("SR-TEST-CARD")).toHaveCount(0);
});

for (const { table, button, confirm } of [
  { table: "bookings", button: "Cancel booking for Booked Guest", confirm: "Yes, cancel it" },
  { table: "enquiries", button: "Delete enquiry for Enquiring Guest", confirm: "Yes, delete it" },
  { table: "gift_cards", button: "Delete gift card for Gifted Guest", confirm: "Yes, delete it" },
]) {
  test(`removing from ${table} asks first, and leaves the rest alone`, async ({ page }) => {
    await addOneOfEach();
    await page.goto("/admin");
    await signIn(page);
    await page.getByRole("button", { name: button }).click();
    await page.getByRole("button", { name: "Keep it" }).click();
    expect(await sql(`select 1 from ${table}`)).toHaveLength(1);

    await page.getByRole("button", { name: button }).click();
    await page.getByRole("button", { name: confirm }).click();
    await expect(page.getByRole("button", { name: button })).toHaveCount(0);
    await expect(page.getByRole("button", { name: confirm })).toHaveCount(0);
    for (const each of ["bookings", "enquiries", "gift_cards"]) {
      expect(await sql(`select 1 from ${each}`), each).toHaveLength(each === table ? 0 : 1);
    }
  });
}

test("removing needs a session, even with the page still open", async ({ page, context }) => {
  await addOneOfEach();
  await page.goto("/admin");
  await signIn(page);
  await page.getByRole("button", { name: "Cancel booking for Booked Guest" }).click();
  await context.clearCookies();
  await page.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(page.getByText("You’ve been signed out.")).toBeVisible();
  expect(await sql("select 1 from bookings")).toHaveLength(1);
});
