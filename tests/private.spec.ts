import { captureForm, expect, fillContact, sql, test } from "./helpers";

const send = "Send enquiry";

test("an enquiry is saved and the form is cleared", async ({ page }) => {
  await page.goto("/private");
  await page.getByLabel(/^Guests/).fill("10");
  await expect(page.getByText("$3,200")).toBeVisible();
  await fillContact(page);
  await page.getByLabel("What’s the occasion?").fill("Birthday");
  await page.getByRole("button", { name: send }).click();

  await expect(page.getByText("Your enquiry is saved.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("");
  expect(await sql("select guests, pairing, name, phone, occasion from enquiries")).toEqual([
    { guests: 10, pairing: "wine", name: "Test Guest", phone: "555 010 0199", occasion: "Birthday" },
  ]);
});

test("missing details are pointed out and nothing is saved", async ({ page }) => {
  await page.goto("/private");
  await page.getByRole("button", { name: send }).click();
  await expect(page.getByText("Please add a name.")).toBeVisible();
  expect(await sql("select 1 from enquiries")).toHaveLength(0);
});

test("the server refuses enquiries the page would never send", async ({ page }) => {
  await page.goto("/private");
  await fillContact(page);
  const again = await captureForm(page, () => page.getByRole("button", { name: send }).click());
  for (const wrong of [{ guests: 7 }, { guests: 23 }, { guests: 9.5 }, { pairing: "beer" }]) {
    expect(await again(wrong), JSON.stringify(wrong)).toContain("Please check the number of guests");
  }
  expect(await again({ phone: "123" })).toContain("Please add a phone number");
  expect(await sql("select 1 from enquiries")).toHaveLength(1);
});
