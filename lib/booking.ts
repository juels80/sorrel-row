// Prices, tables and opening nights. Shared by the pages and the server.

export const DINNER_PRICE = 165;
export const ROOM_FEE = 600;
export const MAX_PARTY = 6;
/** How many open evenings ahead guests can book. */
export const BOOKING_NIGHTS = 8;
export const PRIVATE_MIN = 8;
export const PRIVATE_MAX = 22;

export const pairingIds = ["none", "wine", "alcohol-free"] as const;
export type Pairing = (typeof pairingIds)[number];

export const pairings: { id: Pairing; label: string; price: number }[] = [
  { id: "none", label: "None", price: 0 },
  { id: "wine", label: "Wine", price: 95 },
  { id: "alcohol-free", label: "No alcohol", price: 65 },
];

export function pairingPrice(id: Pairing) {
  return pairings.find((p) => p.id === id)?.price ?? 0;
}

export function dinnerTotal(guests: number, pairing: Pairing) {
  return guests * (DINNER_PRICE + pairingPrice(pairing));
}

export function privateTotal(guests: number, pairing: Pairing) {
  return dinnerTotal(guests, pairing) + ROOM_FEE;
}

export function dollars(amount: number) {
  return "$" + amount.toLocaleString("en-US");
}

/** x and y are percentages on the room plan; width is a percentage too. */
export type DiningTable = { id: number; chairs: number; x: number; y: number; width: number };

export const diningTables: DiningTable[] = [
  { id: 1, chairs: 2, x: 13, y: 20, width: 12 },
  { id: 2, chairs: 2, x: 13, y: 50, width: 12 },
  { id: 3, chairs: 2, x: 13, y: 80, width: 12 },
  { id: 4, chairs: 4, x: 42, y: 27, width: 19 },
  { id: 5, chairs: 4, x: 42, y: 72, width: 19 },
  { id: 6, chairs: 6, x: 69, y: 50, width: 30 },
  { id: 7, chairs: 2, x: 69, y: 85, width: 12 },
];

/** A night is a plain "YYYY-MM-DD" string, so time zones can never shift it. */
export type Night = { date: string; takenTables: number[] };

const CLOSED = ["12-24", "12-25", "01-01"];
const OPEN_DAYS = [3, 4, 5, 6]; // Wednesday to Saturday

/** The next open dates after `today`, as "YYYY-MM-DD". */
export function nextOpenDates(today: string, count: number): string[] {
  const dates: string[] = [];
  const day = new Date(today + "T12:00:00Z");
  while (dates.length < count) {
    day.setUTCDate(day.getUTCDate() + 1);
    const iso = day.toISOString().slice(0, 10);
    if (OPEN_DAYS.includes(day.getUTCDay()) && !CLOSED.includes(iso.slice(5))) dates.push(iso);
  }
  return dates;
}

/** Today's date at the restaurant, whatever clock the server runs on. */
export function restaurantToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function formatNight(date: string, style: "short" | "long") {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: style,
    month: style,
    day: "numeric",
  }).format(new Date(date + "T12:00:00Z"));
}

export function openTables(night: Night, party: number) {
  return diningTables.filter((t) => t.chairs >= party && !night.takenTables.includes(t.id));
}
