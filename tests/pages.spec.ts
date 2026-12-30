import { expect, test } from "./helpers";

const pages = [
  ["/", "Five plates, one seating, seven o’clock"],
  ["/menu", null],
  ["/evening", "Drag through the evening"],
  ["/private", "Take the whole room"],
  ["/gifts", "Give someone dinner"],
  ["/reserve", "Choose your night and your table"],
  ["/admin", "Bookings"],
] as const;

for (const [path, heading] of pages) {
  test(`${path} loads and fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    if (heading) await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("the menu shows dishes from the database, and the vegetarian ones", async ({ page }) => {
  await page.goto("/menu");
  await page.getByRole("button", { name: "Duck, dark berries, celeriac" }).click();
  await expect(page.getByText("Aged ten days for a deeper flavor.")).toBeVisible();
  await page.getByRole("button", { name: "Vegetarian" }).click();
  await expect(page.getByRole("button", { name: "Wild mushroom risotto" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Duck, dark berries, celeriac" })).toHaveCount(0);
});

test("the evening moves to the time you pick", async ({ page }) => {
  await page.goto("/evening");
  await page.getByRole("button", { name: "9:30" }).click();
  await expect(page.getByRole("heading", { name: "Something sweet" })).toBeVisible();
});

test("party size is remembered between pages", async ({ page }) => {
  await page.goto("/reserve");
  await page.getByRole("group", { name: "Guests" }).getByRole("button", { name: "4" }).click();
  const nav = page.getByRole("navigation");
  await nav.getByRole("link", { name: "Menu" }).click();
  await expect(page).toHaveURL("/menu");
  await nav.getByRole("link", { name: "Reserve" }).click();
  await expect(page.getByRole("heading", { name: /^Table 4 for 4,/ })).toBeVisible();
});
