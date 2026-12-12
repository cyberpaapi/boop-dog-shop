import express from "express";
import { addAdoption } from "./adoption.js";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { promisify } from "node:util";
import { scrypt, timingSafeEqual, randomBytes, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
import { one, all, run, token, digest, atomic, uploads } from "./db.js";
const derive = promisify(scrypt);
export const api = express.Router();
const limit = (n) =>
  rateLimit({
    limit: n,
    windowMs: 600000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests. Try again in ten minutes." },
  });
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
const str = (n) => z.string().trim().min(1).max(n);
const email = z.string().trim().email().max(180).toLowerCase();
const product = z.object({
  name: str(70),
  description: str(800),
  category: z.enum(["Walk", "Play", "Dine", "Rest"]),
  price: z.int().min(1).max(1000000),
  stock: z.int().min(0).max(1000000),
  image: z.string().regex(/^\/(uploads\/)?[a-z0-9-]+\.webp$/),
  active: z.int().min(0).max(1),
  version: z.int().nonnegative(),
});
const order = z.object({
  request: z.uuid(),
  customer: z.object({
    name: str(80),
    email,
    phone: z.string().regex(/^[6-9]\d{9}$/),
    address: str(240).min(5),
    city: str(70),
    state: str(70),
    pin: z.string().regex(/^[1-9]\d{5}$/),
  }),
  items: z
    .array(
      z.object({
        id: str(50),
        quantity: z.int().min(1).max(25),
        price: z.int(),
      }),
    )
    .min(1)
    .max(100),
});
const lookup = z.object({ id: str(30).toUpperCase(), email });
const pack = ({ id, items, total, shipping, status, created, tracking }) => ({
  id,
  items: JSON.parse(items),
  total,
  shipping,
  status,
  created,
  tracking,
});
const states = {
  Placed: ["Packed", "Cancelled"],
  Packed: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};
function statusChange(row, status, tracking = "") {
  if (!states[row.status]?.includes(status))
    fail("This order has already changed. Refresh and check its status.", 409);
  if (status === "Cancelled")
    for (const line of JSON.parse(row.items))
      run(
        "UPDATE products SET stock=stock+?,version=version+1 WHERE id=?",
        line.quantity,
        line.id,
      );
  run(
    "UPDATE orders SET status=?,tracking=? WHERE id=?",
    status,
    tracking || row.tracking,
    row.id,
  );
  return pack(one("SELECT * FROM orders WHERE id=?", row.id));
}
api.use(
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET" && req.get("X-Boop") !== "1")
      return fail("Invalid request", 403);
    next();
  },
  express.json({ limit: "64kb" }),
);
api.get("/products", (_, res) =>
  res.json(all("SELECT * FROM products WHERE active=1 ORDER BY rowid")),
);
api.post("/orders", limit(40), (req, res) => {
  const { request, customer, items } = order.parse(req.body);
  const fingerprint = digest(JSON.stringify({ customer, items }));
  const result = atomic(() => {
    const existing = one("SELECT * FROM orders WHERE request=?", request);
    if (existing) {
      if (existing.fingerprint !== fingerprint)
        fail("This checkout was already used.", 409);
      return pack(existing);
    }
    const lines = items.map(({ id, quantity, price }) => {
      const item = one("SELECT * FROM products WHERE id=? AND active=1", id);
      if (!item || item.stock < quantity || item.price !== price)
        fail("Price or availability changed. Check your bag again.", 409);
      run(
        "UPDATE products SET stock=stock-?,version=version+1 WHERE id=?",
        quantity,
        id,
      );
      return {
        id,
        name: item.name,
        price: item.price,
        quantity,
        image: item.image,
      };
    });
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const shipping = subtotal >= 1499 ? 0 : 99;
    const id = "BP-" + randomBytes(6).toString("hex").toUpperCase();
    run(
      "INSERT INTO orders(id,request,fingerprint,customer,email,items,total,shipping,created) VALUES(?,?,?,?,?,?,?,?,?)",
      id,
      request,
      fingerprint,
      JSON.stringify(customer),
      customer.email,
      JSON.stringify(lines),
      subtotal + shipping,
      shipping,
      Date.now(),
    );
    return pack(one("SELECT * FROM orders WHERE id=?", id));
  });
  res.json(result);
});
api.post("/track", limit(50), (req, res) => {
  const { id, email } = lookup.parse(req.body);
  const row = one("SELECT * FROM orders WHERE id=? AND email=?", id, email);
  if (!row) fail("Check the order number and email address.", 404);
  res.json(pack(row));
});
api.post("/cancel", limit(25), (req, res) => {
  const { id, email } = lookup.parse(req.body);
  res.json(
    atomic(() => {
      const row = one("SELECT * FROM orders WHERE id=? AND email=?", id, email);
      if (row?.status !== "Placed")
        fail("Order unavailable or already being packed.", 409);
      return statusChange(row, "Cancelled");
    }),
  );
});
api.post("/login", limit(12), async (req, res) => {
  const { name, password } = z
    .object({ name: str(32), password: str(150) })
    .parse(req.body);
  const user = one("SELECT * FROM admins WHERE name=?", name);
  const result = await derive(password, user?.salt || token(), 64);
  if (
    !user ||
    !timingSafeEqual(Buffer.from(user.hash, "hex"), result) ||
    !one("SELECT 1 FROM admins WHERE name=? AND hash=?", name, user.hash)
  )
    fail("Check your username and password.", 401);
  const sid = token();
  run("DELETE FROM sessions WHERE expires<=?", Date.now());
  run(
    "INSERT INTO sessions VALUES(?,?,?)",
    digest(sid),
    name,
    Date.now() + 28800000,
  );
  res.cookie("boop", sid, {
    maxAge: 28800000,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.SECURE_COOKIE === "1" || req.secure,
    path: "/api",
  });
  res.json({ name });
});
api.use("/admin", (req, res, next) => {
  const sid = digest(
    req.headers.cookie?.match(/(?:^|; *)boop=([a-f0-9]{64})/)?.[1] || "",
  );
  const session = one(
    "SELECT * FROM sessions WHERE id=? AND expires>?",
    sid,
    Date.now(),
  );
  if (!session) fail("Sign in to continue.", 401);
  req.session = session;
  next();
});
addAdoption(api, limit, fail);
api.get("/admin", (req, res) =>
  res.json({
    name: req.session.name,
    dogs: all("SELECT * FROM dogs ORDER BY rowid"),
    applications: all(
      "SELECT id,kind,dog,subject,name,email,city,message,status,created,updated FROM applications ORDER BY created DESC",
    ),
    products: all("SELECT * FROM products ORDER BY rowid"),
    orders: all("SELECT * FROM orders ORDER BY created DESC").map((row) => ({
      ...pack(row),
      customer: JSON.parse(row.customer),
    })),
    states,
  }),
);
api.post("/admin/logout", (req, res) => {
  run("DELETE FROM sessions WHERE id=?", req.session.id);
  res.clearCookie("boop", { path: "/api" }).json({ ok: true });
});
api.post(
  "/admin/upload",
  express.raw({
    type: ["image/png", "image/jpeg", "image/webp"],
    limit: "6mb",
  }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body)) fail("Select a JPEG, PNG or WebP file.");
    const name = randomUUID() + ".webp";
    try {
      const image = sharp(req.body, { limitInputPixels: 30000000 });
      if (!["png", "jpeg", "webp"].includes((await image.metadata()).format))
        throw Error();
      await image
        .rotate()
        .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 88 })
        .toFile(resolve(uploads, name));
    } catch {
      fail("Use a valid photo under 6 MB and 30 megapixels.");
    }
    res.json({ image: "/uploads/" + name });
  },
);
api.post("/admin/products/:id", (req, res) => {
  const p = product.parse(req.body);
  if (
    !existsSync(
      p.image.startsWith("/uploads/")
        ? resolve(uploads, p.image.slice(9))
        : resolve("public", p.image.slice(1)),
    )
  )
    fail("Select a product photo.");
  const args = [
    p.name,
    p.category,
    p.price,
    p.stock,
    p.description,
    p.image,
    p.active,
  ];
  const id = req.params.id === "new" ? randomUUID() : req.params.id;
  if (req.params.id === "new")
    run(
      "INSERT INTO products(name,category,price,stock,description,image,active,id) VALUES(?,?,?,?,?,?,?,?)",
      ...args,
      id,
    );
  else if (
    !run(
      "UPDATE products SET name=?,category=?,price=?,stock=?,description=?,image=?,active=?,version=version+1 WHERE id=? AND version=?",
      ...args,
      id,
      p.version,
    ).changes
  )
    fail(
      "Stock or product details changed. Reload the latest version before saving.",
      409,
    );
  res.json({ id });
});
api.post("/admin/orders/:id", (req, res) => {
  const { status, tracking } = z
    .object({
      status: str(20),
      tracking: z.string().trim().max(120).optional(),
    })
    .parse(req.body);
  res.json(
    atomic(() => {
      const row = one("SELECT * FROM orders WHERE id=?", req.params.id);
      if (!row) fail("Order not found.", 404);
      return statusChange(row, status, tracking);
    }),
  );
});
api.use((req, res) => res.status(404).json({ error: "Unknown request." }));
api.use((err, req, res, next) => {
  if (err instanceof z.ZodError)
    return res.status(400).json({
      error: "Please check " + err.issues[0].path.join(" ") + " and try again.",
    });
  const status = err.status || 500;
  if (status === 500) console.error(err.message);
  res.status(status).json({
    error:
      status === 413
        ? "File too large. The limit is 6 MB."
        : status === 500
          ? "Unable to complete request. Please retry."
          : err instanceof SyntaxError
            ? "Invalid data."
            : err.message,
  });
});
