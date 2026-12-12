import { setAdmin, run, atomic } from "./db.js";
import { randomBytes } from "node:crypto";
const name = process.argv[2] || "owner";
if (!/^[a-z0-9_-]{2,32}$/.test(name))
  throw Error(
    "Use 2 to 32 lowercase letters, numbers, underscores or hyphens.",
  );
if (process.argv[3] === "--remove") {
  await atomic(async () => {
    await run("DELETE FROM sessions WHERE name=?", name);
    await run("DELETE FROM admins WHERE name=?", name);
  });
  console.log("Removed", name);
} else {
  const password = randomBytes(21).toString("base64url");
  await setAdmin(name, password);
  console.log(
    "Admin login for",
    name,
    "at /admin. Save this newly generated password in a password manager.\n" +
      password,
  );
}
