import postgres from "postgres";
import { AsyncLocalStorage } from "node:async_hooks";

const pool = postgres(process.env.DATABASE_URL, {
  ssl: "require",
  prepare: false,
  max: 4,
  idle_timeout: 15,
  connect_timeout: 12,
  types: { millis: { to: 20, from: [20], serialize: String, parse: Number } },
});
const tx = new AsyncLocalStorage();
const sql = () => tx.getStore() || pool;
export function all(query, ...params) {
  let i = 0;
  return sql().unsafe(
    query.replace(/\?/g, () => "$" + ++i),
    params,
  );
}
export async function one(...args) {
  return (await all(...args))[0];
}
export async function run(...args) {
  return { changes: (await all(...args)).count };
}
export const db = {
  exec(statement) {
    const schema = statement
      .replace(/(expires|created|updated) INTEGER/g, "$1 BIGINT")
      .replace(
        /(CREATE TABLE IF NOT EXISTS (?:products|dogs)\()/g,
        "$1 rowid BIGSERIAL UNIQUE, ",
      );
    return sql().unsafe(schema).simple();
  },
};
export function atomic(task) {
  return pool.begin(async (connection) => {
    // Serialise multi-step writes across concurrent function instances.
    await connection.unsafe("SELECT pg_advisory_xact_lock(721031)");
    return tx.run(connection, task);
  });
}
export async function owner() {
  const [salt, hash] = (process.env.STAFF_HASH || "").split(":");
  if (!/^[a-f0-9]{48}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash))
    throw Error("Staff login not configured");
  // Only bootstrap once. A cold start of an old build must never reset a password.
  if (await one("SELECT 1 FROM settings WHERE key='owner-created'")) return;
  await run(
    "INSERT INTO admins VALUES('owner',?,?) ON CONFLICT(name) DO NOTHING",
    salt,
    hash,
  );
  await run("INSERT INTO settings VALUES('owner-created','1')");
}
