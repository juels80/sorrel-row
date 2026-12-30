// Started by Playwright. Sets up an empty database in memory, then builds and runs the site with it.
import { spawn } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { ADMIN_PASSWORD, DATABASE_URL, DB_PORT, PORT } from "./settings";

// Set here, these win over .env.local, so the tests can never reach your own database or the live one.
const env: NodeJS.ProcessEnv = { ...process.env, DATABASE_URL, ADMIN_PASSWORD };
delete env.VERCEL;

function run(...args: string[]) {
  return new Promise<void>((resolve, reject) => {
    spawn(process.execPath, args, { env, stdio: "inherit" })
      .on("error", reject)
      .on("exit", (code) => (code ? reject(new Error(`${args.join(" ")} stopped with code ${code}`)) : resolve()));
  });
}

async function main() {
  const db = await PGlite.create();
  await new PGLiteSocketServer({ db, port: DB_PORT, host: "127.0.0.1", maxConnections: 100 }).start();

  const next = "node_modules/next/dist/bin/next";
  await run("--import", "tsx", "scripts/db-setup.ts");
  await run(next, "build");
  await run(next, "start", "-p", String(PORT));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
