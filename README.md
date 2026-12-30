# Sorrel Row

A concept website for an invented fine dining restaurant, built with Next.js and TypeScript.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. Open this folder in VS Code, then in the terminal:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The page updates as you save files.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work |
| `npm run build` | Checks the types and builds the live version |
| `npm start` | Runs the built version |
| `npm run lint` | Looks for common mistakes |
| `npm test` | Builds the site and checks it in a real browser |
| `npm run db:local` | Runs a small Postgres database on your computer |
| `npm run db:setup` | Creates or updates the tables, and adds the starter menu if there is none |
| `npm run db:generate` | Writes a migration after you change `lib/db/schema.ts` |

## The database

The menu lives in Postgres. Without a `DATABASE_URL` the site still runs, showing the starter menu.

To use a database on your computer:

1. Copy `.env.example` to `.env.local`.
2. Run `npm run db:local` and leave it running.
3. In a second terminal, run `npm run db:setup`, then `npm run dev`.

The live site uses Neon Postgres, connected in the Vercel project, which sets `DATABASE_URL`. Each production deployment runs `npm run db:setup` before building, so the tables are created and updated for you. Preview deployments never change tables.

Bookings go in the `bookings` table, one per table per night. Private dinner enquiries go in `enquiries`, and gift cards in `gift_cards`. See and remove them all at `/admin`, which needs an `ADMIN_PASSWORD` of at least 16 characters. Set it in Vercel for Production only, and in `.env.local` on your computer. Changing it signs everyone out. Without a `DATABASE_URL`, every table shows as free, nothing can be saved and nobody can sign in at `/admin`.

To slow down spam and password guessing, each visitor gets 5 bookings, 5 enquiries and 5 gift cards an hour, and 10 sign-in tries every 15 minutes. Change the numbers in `lib/db/limits.ts`. The counts are in the `rate_limits` table, which holds scrambled IP addresses, never real ones.

Menu changes in the database show on the site within about an hour, or straight away after a new build.

## The tests

`npm test` builds the site, opens it in a browser and tries everything: booking, enquiring, gift cards, the owner's page and the limits. The tests are in `tests/`. They start their own empty database in memory and throw it away afterwards, so they never touch your local database or the live one.

The first time, run `npx playwright install chromium` to get the browser. When a test fails, `npx playwright show-report` shows what happened, step by step.

GitHub also runs them on every pull request (see `.github/workflows/test.yml`). To use that, push your work to a branch, open a pull request, and merge it once the tests pass. If one fails, the run's page has a `playwright-report` to download.

Pushing straight to `main` skips this and updates the live site, so run `npm test` yourself first if you do.

## Where things are

| To change | Open |
| --- | --- |
| Dishes, ingredients, photo dots, drinks | The database. A new one starts from `lib/db/starter-menu.ts` |
| Database tables | `lib/db/schema.ts` |
| Prices, tables, opening days | `lib/booking.ts` |
| Gift card amounts | `lib/gift.ts` |
| Colors for each dish, and all styling | `app/globals.css` |
| The text on a page | `app/<page>/page.tsx` or its file in `components/` |
| Photos | `public/img/` |

`components/visit-provider.tsx` remembers the dish, party size and pairing as a guest moves between pages. It also sets the site's colors from the dish on show.

## What is real so far

The design and every interaction work. The menu comes from the database, and table bookings, private dinner enquiries and gift cards are saved there. Each gift card gets its own code, but nothing is charged and the codes can’t be spent.

## Photos

The photos are licensed from Adobe Stock's free collection. Check the Adobe Stock terms before putting this folder in a public GitHub repository, since that shares the image files themselves.
