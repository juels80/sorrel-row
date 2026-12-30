// The database tables. After changing this file, run `npm run db:generate` to write the migration.
import { relations, sql } from "drizzle-orm";
import { boolean, check, date, integer, pgEnum, pgTable, text, timestamp, unique } from "drizzle-orm/pg-core";
import { pairingIds } from "../booking";
import { palettes } from "../menu";

export const paletteEnum = pgEnum("palette", palettes);
export const pairingEnum = pgEnum("pairing", pairingIds);

export const courses = pgTable("courses", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  /** The order they are served in, from 1. */
  position: integer().notNull().unique(),
  wine: text().notNull(),
  alcoholFree: text("alcohol_free").notNull(),
});

export const dishes = pgTable(
  "dishes",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
    /** True for the dish served instead on the vegetarian menu. */
    vegetarian: boolean().notNull().default(false),
    name: text().notNull(),
    short: text().notNull(),
    description: text().notNull(),
    photo: text().notNull(),
    palette: paletteEnum().notNull(),
  },
  (t) => [unique("dishes_course_vegetarian").on(t.courseId, t.vegetarian)],
);

export const ingredients = pgTable(
  "ingredients",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    dishId: integer("dish_id").notNull().references(() => dishes.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    name: text().notNull(),
    note: text().notNull(),
    x: integer().notNull(),
    y: integer().notNull(),
  },
  (t) => [
    unique("ingredients_dish_position").on(t.dishId, t.position),
    check("ingredients_on_photo", sql`${t.x} between 0 and 100 and ${t.y} between 0 and 100`),
  ],
);

/**
 * To cancel a booking, delete its row. That frees the table.
 * It holds names and phone numbers, so row-level security shuts out every database role except the owner, which the site uses.
 */
export const bookings = pgTable(
  "bookings",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    date: date({ mode: "string" }).notNull(),
    /** A table id from `diningTables` in lib/booking.ts. */
    tableId: integer("table_id").notNull(),
    party: integer().notNull(),
    pairing: pairingEnum().notNull(),
    name: text().notNull(),
    phone: text().notNull(),
    requests: text().notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("bookings_one_per_table").on(t.date, t.tableId), check("bookings_party_size", sql`${t.party} > 0`)],
).enableRLS();

/** Requests for a private dinner, from the Private page. Locked like bookings, for the same reason. */
export const enquiries = pgTable(
  "enquiries",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    guests: integer().notNull(),
    pairing: pairingEnum().notNull(),
    name: text().notNull(),
    phone: text().notNull(),
    occasion: text().notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("enquiries_guests", sql`${t.guests} > 0`)],
).enableRLS();

/** Cards made on the Gifts page. Nothing is charged for them. Locked like bookings, because of the names and codes. */
export const giftCards = pgTable(
  "gift_cards",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    code: text().notNull().unique(),
    /** In whole dollars. */
    amount: integer().notNull(),
    /** The name of the dish on the front, kept as it was, since the menu changes. */
    dish: text().notNull(),
    to: text().notNull(),
    from: text().notNull(),
    message: text().notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("gift_cards_amount", sql`${t.amount} > 0`)],
).enableRLS();

/** How often each visitor has tried something lately. See lib/db/limits.ts. */
export const rateLimits = pgTable("rate_limits", {
  /** What they tried, and a scrambled IP address. */
  key: text().primaryKey(),
  tries: integer().notNull(),
  resetsAt: timestamp("resets_at", { withTimezone: true }).notNull(),
}).enableRLS();

export const coursesRelations = relations(courses, ({ many }) => ({ dishes: many(dishes) }));
export const dishesRelations = relations(dishes, ({ one, many }) => ({
  course: one(courses, { fields: [dishes.courseId], references: [courses.id] }),
  ingredients: many(ingredients),
}));
export const ingredientsRelations = relations(ingredients, ({ one }) => ({
  dish: one(dishes, { fields: [ingredients.dishId], references: [dishes.id] }),
}));
