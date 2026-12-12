import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes, scryptSync, createHash } from "node:crypto";
import { demo } from "./seed.js";

export const dir = resolve(process.env.DATA_DIR || "data");
export const uploads = resolve(dir, "uploads");
mkdirSync(uploads, { recursive: true });
export const db = new DatabaseSync(resolve(dir, "store.sqlite"));
export const one = (sql, ...args) => db.prepare(sql).get(...args);
export const all = (sql, ...args) => db.prepare(sql).all(...args);
export const run = (sql, ...args) => db.prepare(sql).run(...args);
export const token = () => randomBytes(32).toString("hex");
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export function atomic(task) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const answer = task();
    db.exec("COMMIT");
    return answer;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY,name TEXT,category TEXT,price INTEGER CHECK(price>0),stock INTEGER CHECK(stock>=0),
 description TEXT,image TEXT,active INTEGER DEFAULT 1,version INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS orders(
 id TEXT PRIMARY KEY, request TEXT UNIQUE, fingerprint TEXT, customer TEXT, email TEXT, items TEXT,
 total INTEGER, shipping INTEGER, status TEXT DEFAULT 'Placed', created INTEGER, tracking TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS admins(name TEXT PRIMARY KEY,salt TEXT,hash TEXT);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, name TEXT REFERENCES admins(name), expires INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);`);
atomic(() => {
  if (!one("SELECT 1 FROM settings WHERE key='seed'")) {
    for (const row of demo)
      run(
        "INSERT INTO products(id,name,category,price,stock,description,image) VALUES(?,?,?,?,?,?,?)",
        ...row,
        "/" + row[0] + ".webp",
      );
    run("INSERT INTO settings VALUES('seed','1')");
  }
});
export function setAdmin(name, password) {
  const salt = token(),
    hash = scryptSync(password, salt, 64).toString("hex");
  atomic(() => {
    run("DELETE FROM sessions WHERE name=?", name);
    run(
      "INSERT INTO admins VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET salt=excluded.salt,hash=excluded.hash",
      name,
      salt,
      hash,
    );
  });
}
