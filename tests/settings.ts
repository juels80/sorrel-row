// The tests' own ports, database and password. Nothing here is used by the real site.
export const PORT = 3112;
export const DB_PORT = 5434;
export const SITE = `http://localhost:${PORT}`;
export const DATABASE_URL = `postgres://postgres:postgres@127.0.0.1:${DB_PORT}/postgres`;
export const ADMIN_PASSWORD = "only-for-the-tests";
