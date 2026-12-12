import { z } from "zod";
import { randomUUID, randomBytes } from "node:crypto";
import { db, run, one, all, atomic, hasPhoto, digest } from "./db.js";

const sample = [
  [
    "biscuit",
    "Biscuit",
    5,
    "Female",
    "Small",
    "Mumbai",
    "Indie mix",
    "High",
    "/biscuit.webp",
    "I’m a tiny detective. I inspect every shopping bag and sometimes fall asleep on the evidence. I’d love someone who has time for puppy training.",
  ],
  [
    "chutney",
    "Chutney",
    24,
    "Male",
    "Medium",
    "Mumbai",
    "Indian indie",
    "Moderate",
    "/chutney-card.webp",
    "One ear listens for the word walk. The other is on holiday. I love sniffing new routes, making friends and curling up next to you after dinner.",
  ],
  [
    "ladoo",
    "Ladoo",
    96,
    "Female",
    "Small",
    "Mumbai",
    "Terrier mix",
    "Low",
    "/ladoo.webp",
    "I’ve retired from chasing pigeons. My perfect day includes a short stroll, a sunny window and a quiet home where I can snooze.",
  ],
  [
    "pepper",
    "Pepper",
    38,
    "Male",
    "Large",
    "Mumbai",
    "Labrador mix",
    "High",
    "/pepper.webp",
    "A ball and a big open space are my idea of a party. I’m looking for a family who enjoys active afternoons and a little training between games.",
  ],
  [
    "toto",
    "Toto",
    42,
    "Male",
    "Medium",
    "Mumbai",
    "Beagle mix",
    "High",
    "/walk.webp",
    "If a biscuit was here last Tuesday, I’ll find it. I like long walks with plenty of sniff breaks, followed by a nap near my people.",
  ],
  [
    "mango",
    "Mango",
    56,
    "Female",
    "Large",
    "Mumbai",
    "Retriever mix",
    "Moderate",
    "/sock.webp",
    "Your socks will mysteriously migrate to my bed. I’m a gentle companion who loves carrying things and spending time with people.",
  ],
];
// Additive migration. Existing shops keep their inventory, sessions and orders.
await atomic(async () => {
  await db.exec(`CREATE TABLE IF NOT EXISTS dogs(
 id TEXT PRIMARY KEY, name TEXT, months INTEGER, sex TEXT, size TEXT, city TEXT,
 breed TEXT, energy TEXT, image TEXT, story TEXT, status TEXT DEFAULT 'Available', version INTEGER DEFAULT 1);
 CREATE TABLE IF NOT EXISTS applications(
 id TEXT PRIMARY KEY, request TEXT UNIQUE, fingerprint TEXT, kind TEXT, dog TEXT REFERENCES dogs(id),
 subject TEXT, name TEXT, email TEXT, city TEXT, message TEXT, status TEXT DEFAULT 'Received', created INTEGER, updated INTEGER);`);
  if (!(await one("SELECT 1 FROM settings WHERE key='adoption-v1'"))) {
    for (const row of sample)
      await run(
        "INSERT INTO dogs(id,name,months,sex,size,city,breed,energy,image,story) VALUES(?,?,?,?,?,?,?,?,?,?)",
        ...row,
      );
    await run("INSERT INTO settings VALUES('adoption-v1','1')");
  }
});
const field = (n) => z.string().trim().min(1).max(n);
const email = z.string().trim().email().max(180).toLowerCase();
const dogFields = z.object({
  name: field(35),
  months: z.int().min(1).max(360),
  sex: z.enum(["Male", "Female"]),
  size: z.enum(["Small", "Medium", "Large"]),
  city: field(50),
  breed: field(65),
  energy: z.enum(["Low", "Moderate", "High"]),
  story: field(1000),
  image: z.string().regex(/^\/(uploads\/)?[a-z0-9-]+\.webp$/),
  status: z.enum(["Available", "Hidden", "Adopted"]),
  version: z.int().nonnegative(),
});
const application = z.object({
  request: z.uuid(),
  kind: z.enum([
    "Adopt",
    "Foster",
    "Volunteer",
    "Contact",
    "Clinic",
    "Spa",
    "Cafe",
    "Boarding",
  ]),
  dog: field(50).optional(),
  date: z.iso.date().optional(),
  until: z.iso.date().optional(),
  name: field(80),
  email,
  city: field(50),
  message: field(1200).min(10),
  consent: z.literal(true),
});
const publicFields = ({ id, kind, subject, status, created, updated }) => ({
  id,
  kind,
  subject,
  status,
  created,
  updated,
});
export function addAdoption(api, limit, fail) {
  api.get("/dogs", async (_, res) =>
    res.json(
      await all("SELECT * FROM dogs WHERE status='Available' ORDER BY rowid"),
    ),
  );
  api.post("/applications", limit(20), async (req, res) => {
    const a = application.parse(req.body);
    if (["Clinic", "Spa", "Cafe", "Boarding"].includes(a.kind)) {
      const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      if (!a.date || a.date < today) fail("Choose today or a future date.");
      if (a.kind === "Boarding" && (!a.until || a.until <= a.date))
        fail("Pick a later checkout date.");
      a.message =
        "Requested " +
        a.date +
        (a.kind === "Boarding" ? " to " + a.until : "") +
        " | " +
        a.message;
    }
    const fp = digest(JSON.stringify(a));
    res.json(
      await atomic(async () => {
        const prior = await one(
          "SELECT * FROM applications WHERE request=?",
          a.request,
        );
        if (prior) {
          if (prior.fingerprint !== fp)
            fail("This form has already been used.", 409);
          return publicFields(prior);
        }
        const dog =
          a.kind === "Adopt"
            ? await one(
                "SELECT * FROM dogs WHERE id=? AND status='Available'",
                a.dog || "",
              )
            : null;
        if (a.kind === "Adopt" && !dog)
          fail("This dog is no longer listed. Please choose another dog.", 409);
        const id = "AD-" + randomBytes(6).toString("hex").toUpperCase();
        const now = Date.now();
        await run(
          "INSERT INTO applications (id,request,fingerprint,kind,dog,subject,name,email,city,message,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
          id,
          a.request,
          fp,
          a.kind,
          dog?.id ?? null,
          dog?.name ?? a.kind,
          a.name,
          a.email,
          a.city,
          a.message,
          now,
          now,
        );
        return publicFields(
          await one("SELECT * FROM applications WHERE id=?", id),
        );
      }),
    );
  });
  api.post("/applications/track", limit(40), async (req, res) => {
    const q = z.object({ id: field(25).toUpperCase(), email }).parse(req.body);
    const row = await one(
      "SELECT * FROM applications WHERE id=? AND email=?",
      q.id,
      q.email,
    );
    if (!row) fail("Check your application number and email.", 404);
    res.json(publicFields(row));
  });
  // These routes must be mounted after the existing /admin session check.
  api.post("/admin/dogs/:id", async (req, res) => {
    const p = dogFields.parse(req.body);
    if (!(await hasPhoto(p.image))) fail("Select a dog photo.");
    const values = [
      p.name,
      p.months,
      p.sex,
      p.size,
      p.city,
      p.breed,
      p.energy,
      p.story,
      p.image,
      p.status,
    ];
    const id = req.params.id === "new" ? randomUUID() : req.params.id;
    if (req.params.id === "new")
      await run(
        "INSERT INTO dogs(name,months,sex,size,city,breed,energy,story,image,status,id) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        ...values,
        id,
      );
    else if (
      !(
        await run(
          "UPDATE dogs SET name=?,months=?,sex=?,size=?,city=?,breed=?,energy=?,story=?,image=?,status=?,version=version+1 WHERE id=? AND version=?",
          ...values,
          id,
          p.version,
        )
      ).changes
    )
      fail("Profile has changed. Refresh before editing.", 409);
    res.json({ id });
  });
  api.post("/admin/applications/:id", async (req, res) => {
    const { status, previous } = z
      .object({
        status: z.enum([
          "Received",
          "In review",
          "Meeting",
          "Approved",
          "Confirmed",
          "Closed",
        ]),
        previous: field(30),
      })
      .parse(req.body);
    if (
      !(
        await run(
          "UPDATE applications SET status=?,updated=? WHERE id=? AND status=?",
          status,
          Date.now(),
          req.params.id,
          previous,
        )
      ).changes
    )
      fail("Application has changed. Refresh to see the latest status.", 409);
    res.json({ status });
  });
}
