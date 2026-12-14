import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource-variable/figtree";
import "./style.css";
import "./site.css";
import "./chapters.css";
import "./guide.css";
import "./scenes.css";
const path = location.pathname.replace(/\/$/, "");
const shop =
  ["/shop", "/merchandise"].includes(path) ||
  (!path && new URLSearchParams(location.search).has("product"));
const Page =
  path === "/admin"
    ? lazy(() => import("./Admin"))
    : shop
      ? lazy(() => import("./Store"))
      : lazy(() => import("./Site"));
if (shop) document.title = "Merchandise | Ohh My Dog India";
if (path === "/admin") document.title = "Staff | Ohh My Dog India";
createRoot(document.getElementById("root")).render(
  <Suspense fallback={<p className="container">Ohh My Dog India…</p>}>
    <Page />
  </Suspense>,
);
