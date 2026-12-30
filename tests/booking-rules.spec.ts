import { expect, test } from "@playwright/test";
import { dinnerTotal, nextOpenDates, openTables, privateTotal, restaurantToday } from "../lib/booking";

test("opens Wednesday to Saturday, and closes for the holidays", () => {
  // December 22, 2026 is a Tuesday. The 24th, 25th and January 1st are closed.
  expect(nextOpenDates("2026-12-22", 6)).toEqual([
    "2026-12-23",
    "2026-12-26",
    "2026-12-30",
    "2026-12-31",
    "2027-01-02",
    "2027-01-06",
  ]);
});

test("today is the date in New York, not on the server", () => {
  expect(restaurantToday(new Date("2026-07-02T03:30:00Z"))).toBe("2026-07-01");
  expect(restaurantToday(new Date("2026-07-02T04:30:00Z"))).toBe("2026-07-02");
});

test("prices add up", () => {
  expect(dinnerTotal(2, "none")).toBe(330);
  expect(dinnerTotal(2, "wine")).toBe(520);
  expect(privateTotal(10, "wine")).toBe(3200);
});

test("only free tables that are big enough are offered", () => {
  const night = { date: "2026-12-30", takenTables: [4] };
  expect(openTables(night, 3).map((t) => t.id)).toEqual([5, 6]);
});
