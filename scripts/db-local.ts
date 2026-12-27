// Runs a small Postgres database on this computer, for development only. Its files are kept in .data/.
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const PORT = 5433;

async function main() {
  mkdirSync(".data", { recursive: true });
  const db = await PGlite.create(".data/postgres");
  const server = new PGLiteSocketServer({ db, port: PORT, host: "127.0.0.1", maxConnections: 100 });
  await server.start();
  console.log(`Local database ready on port ${PORT}. Leave this running, and press Ctrl+C to stop it.`);

  const stop = async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
