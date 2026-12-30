import { atOnce, captureForm, expect, fillContact, saved, sql, test } from "./helpers";

const request = "Request this table";

test("booking a table saves it and shows it as taken", async ({ page }) => {
  await page.goto("/reserve");
  await page.getByRole("button", { name: "Table 2, 2 chairs" }).click();
  await fillContact(page);
  await page.getByLabel("Allergies or requests").fill("No nuts <b>please</b>");
  await page.getByRole("button", { name: request }).click();

  await expect(page.getByRole("heading", { name: "Your table is saved" })).toBeFocused();
  await expect(page.getByText("No nuts <b>please</b>")).toBeVisible();
  expect(await sql("select table_id, party, pairing, name, phone, requests from bookings")).toEqual([
    { table_id: 2, party: 2, pairing: "wine", name: "Test Guest", phone: "555 010 0199", requests: "No nuts <b>please</b>" },
  ]);

  await page.getByRole("button", { name: "Book another table" }).click();
  await expect(page.getByRole("button", { name: "Table 2, 2 chairs" })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "Table 2, 2 chairs" })).toBeDisabled();
});

test("missing details are pointed out and nothing is saved", async ({ page }) => {
  await page.goto("/reserve");
  await page.getByRole("button", { name: request }).click();
  await expect(page.getByText("Please add a name.")).toBeVisible();
  await expect(page.getByText("Please add a phone number we can call.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  expect(await sql("select 1 from bookings")).toHaveLength(0);
});

test("asking for a table that has just gone says so", async ({ page }) => {
  await page.goto("/reserve");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: request }).click());
  await expect(page.getByRole("heading", { name: "Your table is saved" })).toBeVisible();
  expect(await again()).toContain("Someone just took that table.");
  expect(await sql("select 1 from bookings")).toHaveLength(1);
});

test("two guests asking at the same moment can't both get the table", async ({ page }) => {
  await page.goto("/reserve");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: request }).click());
  const replies = await atOnce(4, () => again({ tableId: 3 }));
  expect(replies.filter(saved)).toHaveLength(1);
  expect(await sql("select 1 from bookings where table_id = 3")).toHaveLength(1);
});

test("the server refuses bookings the page would never send", async ({ page }) => {
  await page.goto("/reserve");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: request }).click());
  const free = { tableId: 5 };
  for (const wrong of [
    { ...free, party: 5 },
    { ...free, party: 0 },
    { ...free, date: "2020-01-01" },
    { ...free, pairing: "beer" },
    { tableId: 99 },
  ]) {
    expect(await again(wrong), JSON.stringify(wrong)).toContain("can’t be booked for that evening");
  }
  expect(await again({ ...free, name: " " })).toContain("Please add a name.");
  expect(await sql("select 1 from bookings")).toHaveLength(1);
});
