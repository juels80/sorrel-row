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

## Where things are

| To change | Open |
| --- | --- |
| Dishes, ingredients, photo dots, drinks | `lib/menu.ts` |
| Prices, tables, opening days | `lib/booking.ts` |
| Colors for each dish, and all styling | `app/globals.css` |
| The text on a page | `app/<page>/page.tsx` or its file in `components/` |
| Photos | `public/img/` |

`components/visit-provider.tsx` remembers the dish, party size and pairing as a guest moves between pages. It also sets the site's colors from the dish on show.

## What is real so far

The design and every interaction work. Nothing is saved yet: `lib/nights.ts` holds sample availability, and the three forms stop after checking what was typed. Comments mark where the later steps plug in.

## Photos

The photos are licensed from Adobe Stock's free collection. Check the Adobe Stock terms before putting this folder in a public GitHub repository, since that shares the image files themselves.
