import { captureForm, expect, sql, test } from "./helpers";

const create = "Create gift card";

test("a gift card is saved with its own code", async ({ page }) => {
  await page.goto("/gifts");
  await page.getByRole("button", { name: "$520, two with wine" }).click();
  await page.getByRole("button", { name: "Duck" }).click();
  await page.getByLabel("To", { exact: true }).fill("Test Friend");
  await page.getByLabel("From", { exact: true }).fill("Test Guest");
  await page.getByLabel("Message").fill("Enjoy it");
  await page.getByRole("button", { name: create }).click();

  await expect(page.getByRole("heading", { name: "Your gift card is saved" })).toBeFocused();
  const [{ code, ...card }] = await sql<{ code: string }>('select code, amount, dish, "to", "from", message from gift_cards');
  expect(code).toMatch(/^SR-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  await expect(page.getByText(code)).toBeVisible();
  expect(card).toEqual({
    amount: 520,
    dish: "Duck, dark berries, celeriac",
    to: "Test Friend",
    from: "Test Guest",
    message: "Enjoy it",
  });

  await page.getByRole("button", { name: "Design another card" }).click();
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("From", { exact: true })).toHaveValue("Test Guest");
});

test("missing names are pointed out and nothing is saved", async ({ page }) => {
  await page.goto("/gifts");
  await page.getByRole("button", { name: create }).click();
  await expect(page.getByText("Please add who it’s for.")).toBeVisible();
  await expect(page.getByText("Please add who it’s from.")).toBeVisible();
  await expect(page.getByLabel("To", { exact: true })).toBeFocused();
  expect(await sql("select 1 from gift_cards")).toHaveLength(0);
});

test("the server refuses gift cards the page would never send", async ({ page }) => {
  await page.goto("/gifts");
  await page.getByLabel("To", { exact: true }).fill("Test Friend");
  await page.getByLabel("From", { exact: true }).fill("Test Guest");
  const again = await captureForm(page, () => page.getByRole("button", { name: create }).click());
  expect(await again({ amount: 1 })).toContain("Please choose one of the amounts.");
  expect(await again({ dish: "Pizza" })).toContain("just left the menu");
  expect(await again({ to: " " })).toContain("Please add who it’s for.");
  expect(await sql("select 1 from gift_cards")).toHaveLength(1);
});
