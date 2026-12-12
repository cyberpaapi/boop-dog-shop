import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
export const dir = resolve(process.env.DATA_DIR || "data");
export const uploads = resolve(dir, "uploads");
mkdirSync(uploads, { recursive: true });
export const db = new DatabaseSync(resolve(dir, "store.sqlite"));
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
export const one = (sql, ...args) => db.prepare(sql).get(...args);
export const all = (sql, ...args) => db.prepare(sql).all(...args);
export const run = (sql, ...args) => db.prepare(sql).run(...args);
// Local transaction callbacks only await the synchronous SQLite operations.
export async function atomic(task) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const answer = await task();
    db.exec("COMMIT");
    return answer;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
