import { diningTables, nextOpenDates, restaurantToday, type Night } from "./booking";

/**
 * SAMPLE DATA. Marks a few tables as taken so the room plan looks lived in.
 * Step 4 of the plan replaces this with a query on the bookings table.
 */
export function getNights(): Night[] {
  return nextOpenDates(restaurantToday(), 8).map((date, i) => ({
    date,
    takenTables: diningTables.filter((t) => (t.id * 3 + i * 2) % 7 < 2).map((t) => t.id),
  }));
}
