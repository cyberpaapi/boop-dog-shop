import { randomBytes, scryptSync, createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { demo } from "./seed.js";
const cloud = Boolean(process.env.VERCEL);
if (cloud && !process.env.DATABASE_URL) throw Error("Configure DATABASE_URL");
const adapter = cloud ? await import("./cloud.js") : await import("./local.js");
export const { db, one, all, run, atomic, uploads, dir } = adapter;
export async function hasPhoto(path) {
  if (!path.startsWith("/uploads/"))
    return existsSync(resolve("public", path.slice(1)));
  return cloud
    ? !!(await one("SELECT 1 FROM photos WHERE name=?", path.slice(9)))
    : existsSync(resolve(uploads, path.slice(9)));
}
export async function savePhoto(name, bytes) {
  if (cloud)
    await run("INSERT INTO photos(name,bytes) VALUES(?,?)", name, bytes);
  else await writeFile(resolve(uploads, name), bytes);
}
export const token = () => randomBytes(32).toString("hex");
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
await atomic(async () => {
  await db.exec(`CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY,name TEXT,category TEXT,price INTEGER CHECK(price>0),stock INTEGER CHECK(stock>=0),
 description TEXT,image TEXT,active INTEGER DEFAULT 1,version INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS orders(
 id TEXT PRIMARY KEY, request TEXT UNIQUE, fingerprint TEXT, customer TEXT, email TEXT, items TEXT,
 total INTEGER, shipping INTEGER, status TEXT DEFAULT 'Placed', created INTEGER, tracking TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS admins(name TEXT PRIMARY KEY,salt TEXT,hash TEXT);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, name TEXT REFERENCES admins(name), expires INTEGER);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT);`);
  if (cloud) {
    await db.exec(
      "CREATE TABLE IF NOT EXISTS photos(name TEXT PRIMARY KEY, bytes BYTEA)",
    );
    await adapter.owner();
  }
  if (!(await one("SELECT 1 FROM settings WHERE key='seed'"))) {
    for (const row of demo)
      await run(
        "INSERT INTO products(id,name,category,price,stock,description,image) VALUES(?,?,?,?,?,?,?)",
        ...row,
        "/" + row[0] + ".webp",
      );
    await run("INSERT INTO settings VALUES('seed','1')");
  }
});
export async function setAdmin(name, password) {
  const salt = token(),
    hash = scryptSync(password, salt, 64).toString("hex");
  await atomic(async () => {
    await run("DELETE FROM sessions WHERE name=?", name);
    await run(
      "INSERT INTO admins VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET salt=excluded.salt,hash=excluded.hash",
      name,
      salt,
      hash,
    );
  });
}
