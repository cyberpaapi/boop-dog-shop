import express from "express";
import helmet from "helmet";
import { resolve } from "node:path";
import { api } from "./api.js";
import { uploads } from "./db.js";
const app = express();
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        upgradeInsecureRequests: null,
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        frameAncestors: ["'none'"],
      },
    },
    strictTransportSecurity:
      process.env.SECURE_COOKIE === "1" ? undefined : false,
  }),
);
app.use("/api", api);
app.use("/uploads", express.static(uploads, { fallthrough: false }));
if (process.argv.includes("--dev")) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: {
      middlewareMode: true,
      fs: {
        deny: [
          "**/data/**",
          "**/server/**",
          "**/*.sqlite*",
          "**/.git/**",
          "**/.env*",
        ],
      },
    },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static("dist"));
  app.get(
    [
      "/admin",
      "/",
      "/shop",
      "/adopt",
      "/adopt/:id",
      "/how-it-works",
      "/merchandise",
      "/clinic",
      "/spa",
      "/cafe",
      "/boarding",
      "/animal-police",
      "/applications",
      "/contact",
      "/saved",
    ],
    (_, res) => res.sendFile(resolve("dist/index.html")),
  );
}
app.use((err, req, res, next) => res.sendStatus(err.status || 500));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
app.listen(port, host, () =>
  console.log("Ohh My Dog India is running at http://" + host + ":" + port),
);
