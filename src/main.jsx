import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/bagel-fat-one/latin-400.css";
import "@fontsource-variable/figtree";
import "./style.css";
import Store from "./Store";
const Admin = lazy(() => import("./Admin"));
createRoot(document.getElementById("root")).render(
  location.pathname.replace(/\/$/, "") === "/admin" ? (
    <Suspense fallback={<p>Loading store…</p>}>
      <Admin />
    </Suspense>
  ) : (
    <Store />
  ),
);
