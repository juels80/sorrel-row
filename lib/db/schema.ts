// The database tables. After changing this file, run `npm run db:generate` to write the migration.
import { relations, sql } from "drizzle-orm";
import { boolean, check, integer, pgEnum, pgTable, text, unique } from "drizzle-orm/pg-core";
import { palettes } from "../menu";

export const paletteEnum = pgEnum("palette", palettes);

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

export const coursesRelations = relations(courses, ({ many }) => ({ dishes: many(dishes) }));
export const dishesRelations = relations(dishes, ({ one, many }) => ({
  course: one(courses, { fields: [dishes.courseId], references: [courses.id] }),
  ingredients: many(ingredients),
}));
export const ingredientsRelations = relations(ingredients, ({ one }) => ({
  dish: one(dishes, { fields: [ingredients.dishId], references: [dishes.id] }),
}));
