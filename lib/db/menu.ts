import "server-only";
import { cacheLife } from "next/cache";
import type { Course } from "../menu";
import { getDb } from "./client";
import { starterMenu } from "./starter-menu";

const COURSES = 5; // The evening timeline and the text on the pages are written for five plates.

/** The menu, in serving order. A change in the database shows on the site within about an hour. */
export async function getMenu(): Promise<Course[]> {
  "use cache";
  cacheLife("hours");

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("DATABASE_URL is not set, so the site is showing the starter menu.");
    return starterMenu;
  }

  const rows = await getDb(url).query.courses.findMany({
    orderBy: (course, { asc }) => asc(course.position),
    with: { dishes: { with: { ingredients: { orderBy: (ingredient, { asc }) => asc(ingredient.position) } } } },
  });
  if (rows.length !== COURSES) {
    throw new Error(`The menu needs ${COURSES} courses, but the database has ${rows.length}. Has "npm run db:setup" been run?`);
  }

  return rows.map((row) => {
    const [dish, vegetarian] = [false, true].map((wanted) => {
      const found = row.dishes.find((d) => d.vegetarian === wanted);
      if (!found) return undefined;
      if (!found.ingredients.length) throw new Error(`"${found.name}" needs at least one ingredient.`);
      const { name, short, description, photo, palette } = found;
      return { name, short, description, photo, palette, ingredients: found.ingredients.map(({ name, note, x, y }) => ({ name, note, x, y })) };
    });
    if (!dish) throw new Error(`Course ${row.position} has no main dish.`);
    return { wine: row.wine, alcoholFree: row.alcoholFree, dish, vegetarian };
  });
}
