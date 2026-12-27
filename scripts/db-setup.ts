// Creates or updates the tables, then adds the starter menu if there is no menu yet. Safe to run again.
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { connect } from "../lib/db/client";
import { courses, dishes, ingredients } from "../lib/db/schema";
import { starterMenu } from "../lib/db/starter-menu";

async function main() {
  const url = process.env.DATABASE_URL;
  // Vercel runs this before each build. Only the live site may change tables, never a preview of unfinished work.
  if (process.env.VERCEL && (!url || process.env.VERCEL_ENV !== "production")) {
    console.log("Skipping database setup: this is a preview, or DATABASE_URL is not set.");
    return;
  }
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local first.");
  const db = connect(url);

  try {
    await migrate(db, { migrationsFolder: "lib/db/migrations" });
    console.log("Tables are up to date.");

    const added = await db.transaction(async (tx) => {
      if (await tx.$count(courses)) return false;
      for (const [i, { wine, alcoholFree, dish, vegetarian }] of starterMenu.entries()) {
        const [course] = await tx.insert(courses).values({ position: i + 1, wine, alcoholFree }).returning();
        for (const plate of [dish, vegetarian]) {
          if (!plate) continue;
          const { ingredients: parts, ...details } = plate;
          const [row] = await tx
            .insert(dishes)
            .values({ ...details, courseId: course.id, vegetarian: plate === vegetarian })
            .returning();
          await tx.insert(ingredients).values(parts.map((part, k) => ({ ...part, dishId: row.id, position: k + 1 })));
        }
      }
      return true;
    });
    console.log(added ? "Added the starter menu." : "There is already a menu, so it was left alone.");
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
