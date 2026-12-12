import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import express from "express";
import { once } from "node:events";
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "boop-test-"));
const { db, setAdmin } = await import("../server/db.js");
const { api } = await import("../server/api.js");
const app = express().use("/api", api).listen(0, "127.0.0.1");
await once(app, "listening");
after(() => {
  app.close();
  db.close();
  rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});
const origin = "http://127.0.0.1:" + app.address().port + "/api/";
async function call(path, body, cookie = "", status = 200) {
  const response = await fetch(origin + path, {
    method: body ? "POST" : "GET",
    headers: { cookie, "X-Boop": "1", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  if (path === "login" && response.ok)
    return response.headers.get("set-cookie").split(";")[0];
  return data;
}
const user = { name: "tester", password: randomUUID() };
await setAdmin(user.name, user.password);
const cookie = await call("login", user);
const customer = {
  name: "Test",
  email: "demo@example.org",
  phone: "9000000000",
  address: "Test Road",
  city: "Mumbai",
  state: "Maharashtra",
  pin: "400001",
};
const order = (id = "collar", quantity = 1, price = 799) => ({
  request: randomUUID(),
  customer,
  items: [{ id, quantity, price }],
});
const find = async (id) => (await call("products")).find((x) => x.id === id);
test("staff access, request validation and forged totals", async () => {
  await call("admin", undefined, "", 401);
  await call("admin/products/new", {}, "", 401);
  await call("orders", order("collar", 0), "", 400);
  await call("orders", order("collar", 1, 1), "", 409);
  const row = await call("orders", { ...order(), total: 1, shipping: 0 });
  assert.equal(row.total, 898);
  assert.equal(row.shipping, 99);
  assert.ok(!row.customer);
});
test("idempotent checkout, stale updates, private lookup and cancellation", async () => {
  const original = await find("collar"),
    payload = order("collar", 2);
  const [a, b] = await Promise.all([
    call("orders", payload),
    call("orders", payload),
  ]);
  assert.equal(a.id, b.id);
  assert.equal(a.total, 1598);
  assert.equal((await find("collar")).stock, original.stock - 2);
  await call("admin/products/collar", original, cookie, 409);
  const info = { id: a.id, email: customer.email };
  await call("track", { ...info, email: "other@example.org" }, "", 404);
  assert.equal((await call("track", info)).status, "Placed");
  assert.equal((await call("cancel", info)).status, "Cancelled");
  await call("cancel", info, "", 409);
  assert.equal((await find("collar")).stock, original.stock);
});
test("multi-line out of stock rolls back the full order", async () => {
  const before = await find("bed"),
    payload = order("bed", 1, 2499);
  payload.items.push(...order("bed", 25, 2499).items);
  await call("orders", payload, "", 409);
  assert.equal((await find("bed")).stock, before.stock);
});
test("order progression and courier reference", async () => {
  const { id } = await call("orders", order());
  const change = "admin/orders/" + id;
  await call(change, { status: "Delivered" }, cookie, 409);
  await call(change, { status: "Packed" }, cookie);
  await call("cancel", { id, email: customer.email }, "", 409);
  await call(change, { status: "Shipped", tracking: "Parcel 123" }, cookie);
  const delivered = await call(change, { status: "Delivered" }, cookie);
  assert.equal(delivered.tracking, "Parcel 123");
  assert.equal(delivered.status, "Delivered");
});
const request = (kind) => ({
  kind,
  request: randomUUID(),
  consent: true,
  name: "Test",
  email: customer.email,
  city: "Mumbai",
  message: "Fictional details for testing.",
});
test("adoption, consent, private status, duplicate retries and staff review", async () => {
  const body = { ...request("Adopt"), dog: "chutney" };
  await call("applications", { ...body, consent: false }, "", 400);
  const [a, b] = await Promise.all([
    call("applications", body),
    call("applications", body),
  ]);
  assert.equal(a.id, b.id);
  assert.equal(a.subject, "Chutney");
  await call("applications", { ...body, name: "Changed" }, "", 409);
  const info = { id: a.id, email: customer.email };
  await call(
    "applications/track",
    { ...info, email: "other@example.org" },
    "",
    404,
  );
  const path = "admin/applications/" + a.id;
  const edit = { status: "In review", previous: "Received" };
  await call(path, edit, "", 401);
  await call(path, edit, cookie);
  await call(path, edit, cookie, 409);
  const result = await call("applications/track", info);
  assert.equal(result.status, edit.status);
  assert.deepEqual(Object.keys(result).sort(), [
    "created",
    "id",
    "kind",
    "status",
    "subject",
    "updated",
  ]);
  assert.equal(
    (await call("admin", undefined, cookie)).applications[0].message,
    body.message,
  );
});
test("dog visibility, stale edits, placement and profile creation", async () => {
  const dog = (await call("dogs"))[0];
  const path = "admin/dogs/" + dog.id;
  await call(path, dog, "", 401);
  await call(path, { ...dog, status: "Adopted" }, cookie);
  await call(path, dog, cookie, 409);
  assert.ok(!(await call("dogs")).some((d) => d.id === dog.id));
  await call("applications", { ...request("Adopt"), dog: dog.id }, "", 409);
  const { id } = await call(
    "admin/dogs/new",
    { ...dog, name: "Sunny" },
    cookie,
  );
  assert.equal((await call("dogs")).find((d) => d.id === id).name, "Sunny");
});
test("service dates, boarding checkout and welfare requests", async () => {
  const visit = { ...request("Boarding"), date: "2099-02-02" };
  await call("applications", { ...visit, until: visit.date }, "", 400);
  await call("applications", { ...visit, until: "2099-02-05" });
  for (const kind of ["Spa", "Clinic", "Cafe"]) {
    await call(
      "applications",
      { ...request(kind), date: "2020-01-01" },
      "",
      400,
    );
    assert.equal(
      (await call("applications", { ...request(kind), date: visit.date })).kind,
      kind,
    );
  }
  for (const kind of ["Foster", "Volunteer", "Contact"])
    assert.equal(
      (await call("applications", request(kind))).status,
      "Received",
    );
});
test("photo upload, create, edit, unpublish and logout", async () => {
  const r = await fetch(origin + "admin/upload", {
    method: "POST",
    headers: { cookie, "X-Boop": "1", "Content-Type": "image/webp" },
    body: readFileSync("public/bed.webp"),
  });
  assert.equal(r.status, 200);
  const { image } = await r.json();
  const { id } = await call(
    "admin/products/new",
    { ...(await find("bed")), image, name: "Test bed" },
    cookie,
  );
  assert.equal((await find(id)).image, image);
  await call(
    "admin/products/" + id,
    { ...(await find(id)), active: 0 },
    cookie,
  );
  assert.equal(await find(id), undefined);
  await call("orders", order(id, 1, 2499), "", 409);
  await call("admin/logout", {}, cookie);
  await call("admin", undefined, cookie, 401);
});
