import { Snapshot } from "./PupScenes";
import React, { useState, useEffect } from "react";
import { api, saved, remember, Field, Dialog, Status, money } from "./common";
import { Logo, categories } from "./Home";
import Intake from "./Intake";
import { Plus, RefreshCw } from "lucide-react";
const blank = {
  id: "new",
  name: "",
  price: "",
  stock: 0,
  description: "",
  image: "",
  version: 0,
  category: "Walk",
  active: 1,
};
function Editor({ original, user, close, refresh }) {
  const key = "draft." + user + "." + original.id;
  const draft = saved(key, null);
  const [item, set] = useState(draft || original),
    [warning, warn] = useState(draft ? "Recovered local draft." : ""),
    [error, report] = useState(""),
    [busy, wait] = useState(false);
  function edit(changes) {
    const next = { ...item, ...changes };
    set(next);
    warn(
      remember(key, next)
        ? "Draft saved on this device."
        : "Draft storage unavailable.",
    );
  }
  async function upload(file) {
    if (!file) return;
    wait(true);
    report("");
    try {
      edit(await api("admin/upload", file));
    } catch (e) {
      report(e.message);
    } finally {
      wait(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (!item.image) return report("Add a product photo first.");
    wait(true);
    report("");
    try {
      await api("admin/products/" + original.id, item);
      remember(key, null);
      close();
      refresh();
    } catch (err) {
      report(err.message);
      if (err.status === 409) refresh();
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog
      title={original.id === "new" ? "Add product" : "Edit product"}
      close={() => !busy && close()}
    >
      <form className="stack" onSubmit={submit}>
        <fieldset className="stack" disabled={busy}>
          {warning && (
            <p className="notice">
              {warning}{" "}
              <button
                type="button"
                className="link"
                onClick={() => {
                  remember(key, null);
                  set(original);
                  warn("");
                  report("");
                }}
              >
                Discard draft
              </button>
            </p>
          )}
          <Field
            label="Product name"
            value={item.name}
            maxLength={70}
            onChange={(e) => edit({ name: e.target.value })}
          />
          <label>
            Category
            <select
              value={item.category}
              onChange={(e) => edit({ category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <textarea
              required
              maxLength={800}
              value={item.description}
              onChange={(e) => edit({ description: e.target.value })}
            />
          </label>
          <div className="row">
            {["price", "stock"].map((k) => (
              <Field
                key={k}
                type="number"
                label={k === "price" ? "Price (₹)" : "Stock"}
                min={k === "stock" ? 0 : 1}
                max={1000000}
                value={item[k]}
                onChange={(e) =>
                  edit({
                    [k]: e.target.value === "" ? "" : Number(e.target.value),
                  })
                }
              />
            ))}
          </div>
          {item.image && (
            <img className="thumb" src={item.image} alt="Product preview" />
          )}
          <label>
            Photo (JPEG, PNG or WebP)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => upload(e.target.files[0])}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={!!item.active}
              onChange={(e) => edit({ active: Number(e.target.checked) })}
            />
            Visible in shop
          </label>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Working…" : "Save product"}
        </button>
      </form>
    </Dialog>
  );
}
function OrderEditor({ order: o, states, close, refresh }) {
  const [code, set] = useState(""),
    [busy, wait] = useState(false),
    [error, report] = useState(""),
    [confirm, ask] = useState(false);
  const c = o.customer,
    next = states[o.status];
  async function update(status) {
    wait(true);
    try {
      await api("admin/orders/" + o.id, { status, tracking: code });
      close();
      refresh();
    } catch (e) {
      report(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog title="Order details" close={() => !busy && close()}>
      <div className="stack">
        <Status order={o} />
        <address>
          {c.name}
          <br />
          {c.email}
          <br />
          {c.phone}
          <br />
          {c.address}, {c.city}, {c.state} {c.pin}
        </address>
        {o.status === "Packed" && (
          <label>
            Courier reference (optional)
            <input
              value={code}
              maxLength={120}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        )}
        {next.length > 0 && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => update(next[0])}
          >
            Mark as {next[0].toLowerCase()}
          </button>
        )}
        {next.includes("Cancelled") &&
          (confirm ? (
            <div className="notice">
              Return all items to stock?
              <div className="row">
                <button onClick={() => ask(false)}>Keep order</button>
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => update("Cancelled")}
                >
                  Confirm cancellation
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => ask(true)}>Cancel order</button>
          ))}
        {error && <p role="alert">{error}</p>}
      </div>
    </Dialog>
  );
}
export default function Admin() {
  const [data, set] = useState(null),
    [error, report] = useState(""),
    [busy, wait] = useState(true),
    [tab, choose] = useState("Requests"),
    [q, search] = useState(""),
    [selected, show] = useState(null),
    [status, filter] = useState("All");
  async function refresh() {
    wait(true);
    report("");
    try {
      set(await api("admin"));
    } catch (e) {
      if (e.status === 401) {
        set(null);
        show(null);
      } else report(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  async function auth(e) {
    e.preventDefault();
    wait(true);
    report("");
    try {
      if (data) {
        await api("admin/logout", {});
        set(null);
        search("");
        show(null);
      } else {
        await api("login", Object.fromEntries(new FormData(e.currentTarget)));
        await refresh();
      }
    } catch (err) {
      report(err.message);
    } finally {
      wait(false);
    }
  }
  const orders = tab === "Orders";
  const rows = data
    ? (orders ? data.orders : data.products).filter((r) => {
        const text = orders
          ? [r.id, r.customer.name, r.customer.email, r.customer.phone]
          : [r.name, r.category];
        return (
          (!orders || status === "All" || r.status === status) &&
          text.join(" ").toLowerCase().includes(q.toLowerCase())
        );
      })
    : [];
  return (
    <main className="container admin">
      <header className="row">
        <Logo />
        <a href="/">Visit site</a>
        {data && <button onClick={auth}>Sign out</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      {!data ? (
        <div className="staffWelcome">
          <form onSubmit={auth} className="stack login">
            <h1>Staff login</h1>
            <p>
              Review adoption requests, plan visits and manage orders. Use your
              individual staff account.
            </p>
            <Field label="Username" name="name" autoComplete="username" />
            <Field
              type="password"
              label="Password"
              name="password"
              autoComplete="current-password"
            />
            <button className="primary" disabled={busy}>
              {busy ? "Connecting…" : "Sign in"}
            </button>
          </form>
          <Snapshot scene="tracking" caption="On desk duty." />
        </div>
      ) : (
        <>
          <div className="row">
            <h1>Staff desk</h1>
            <button
              className="icon"
              aria-label="Refresh"
              disabled={busy}
              onClick={refresh}
            >
              <RefreshCw />
            </button>
          </div>
          <div className="stats">
            <p>
              To pack
              <strong>
                {data.orders.filter((o) => o.status === "Placed").length}
              </strong>
            </p>
            <p>
              New requests
              <strong>
                {
                  data.applications.filter((o) => o.status === "Received")
                    .length
                }
              </strong>
            </p>
            <p>
              Delivered value
              <strong>
                {money(
                  data.orders.reduce(
                    (s, o) => s + (o.status === "Delivered" ? o.total : 0),
                    0,
                  ),
                )}
              </strong>
            </p>
            <p>
              Available dogs
              <strong>
                {data.dogs.filter((p) => p.status === "Available").length}
              </strong>
            </p>
          </div>
          <details className="staffBrief">
            <summary>
              Shift notes ·{" "}
              {data.products.filter((p) => p.active && p.stock <= 3).length}{" "}
              low-stock items
            </summary>
            <p>
              {data.applications.filter((r) => r.status === "In review").length}{" "}
              requests in review ·{" "}
              {data.applications.filter((r) => r.status === "Meeting").length}{" "}
              at the meeting stage ·{" "}
              {data.orders.filter((r) => r.status === "Packed").length} orders
              packed.
            </p>
            <p>Published products with three or fewer left</p>
            {data.products
              .filter((p) => p.active && p.stock <= 3)
              .map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    choose("Products");
                    search(p.name);
                    show(p);
                  }}
                >
                  {p.name} · {p.stock} left
                </button>
              ))}
            {!data.products.some((p) => p.active && p.stock <= 3) && (
              <p>All published products are above the restock threshold.</p>
            )}
            <p>
              Confirm availability directly before changing a request to
              Confirmed. Status updates appear in tracking. This demo doesn’t
              send emails.
            </p>
          </details>
          <div className="tabs">
            {["Requests", "Dogs", "Orders", "Products"].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  choose(t);
                  search("");
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Requests" || tab === "Dogs" ? (
            <Intake data={data} key={tab} tab={tab} refresh={refresh} />
          ) : (
            <>
              <div className="row filters">
                <input
                  type="search"
                  value={q}
                  aria-label="Search"
                  placeholder={
                    orders ? "Find order or customer" : "Find product"
                  }
                  onChange={(e) => search(e.target.value)}
                />
                {orders ? (
                  <select
                    aria-label="Order status"
                    value={status}
                    onChange={(e) => filter(e.target.value)}
                  >
                    {["All", ...Object.keys(data.states)].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <button className="primary" onClick={() => show(blank)}>
                    <Plus size={20} />
                    Add product
                  </button>
                )}
              </div>
              {!rows.length && (
                <p className="notice">
                  {q || status !== "All"
                    ? "No matches."
                    : "New orders will appear here."}
                </p>
              )}
              {rows.map((r) => (
                <button key={r.id} className="record" onClick={() => show(r)}>
                  {orders ? (
                    <>
                      <span>
                        {r.id}
                        <small>
                          {new Date(r.created).toLocaleString("en-IN")}
                        </small>
                      </span>
                      <span>{r.customer.name}</span>
                      <span>{money(r.total)}</span>
                      <span>{r.status}</span>
                    </>
                  ) : (
                    <>
                      <span>
                        <img src={r.image} alt="" />
                        {r.name}
                      </span>
                      <span>{money(r.price)}</span>
                      <span>{r.stock} in stock</span>
                      <span>{r.active ? "Published" : "Hidden"}</span>
                    </>
                  )}
                </button>
              ))}
              {selected &&
                (orders ? (
                  <OrderEditor
                    order={selected}
                    states={data.states}
                    close={() => show(null)}
                    refresh={refresh}
                  />
                ) : (
                  <Editor
                    user={data.name}
                    original={
                      data.products.find((p) => p.id === selected.id) || blank
                    }
                    close={() => show(null)}
                    refresh={refresh}
                  />
                ))}
            </>
          )}
        </>
      )}
    </main>
  );
}
