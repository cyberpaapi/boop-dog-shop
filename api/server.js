import express from "express";
import helmet from "helmet";
import { api } from "../server/api.js";
import { one } from "../server/db.js";
const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use("/api", api);
app.get("/uploads/:file", async (req, res) => {
  if (!/^[a-z0-9-]+\.webp$/.test(req.params.file)) return res.sendStatus(404);
  const row = await one(
    "SELECT bytes FROM photos WHERE name=?",
    req.params.file,
  );
  if (!row) return res.sendStatus(404);
  res
    .set("Cache-Control", "public,max-age=31536000,immutable")
    .type("image/webp")
    .send(row.bytes);
});
app.use((err, req, res, next) => res.sendStatus(500));
export default app;
