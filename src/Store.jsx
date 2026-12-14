import { MenuButton } from "./MenuButton";
import { Kits } from "./DogLife";
import { NextStops } from "./PupScenes";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  Plus,
  Minus,
  Trash2,
  PawPrint,
  Check,
  Link2,
} from "lucide-react";
import { Guide } from "./Guide";
import { Header, Hero, Logo, categories } from "./Home";
import {
  api,
  saved,
  remember,
  Dialog,
  Field,
  Lines,
  Status,
  money,
} from "./common";
const crimes = [
  [
    "squat",
    "The public pooper",
    "Three spins. One squat. An audience.",
    "bags",
    "Walk",
  ],
  [
    "pee",
    "The serial marker",
    "Every lamppost needs a reply.",
    "leash",
    "Walk",
  ],
  [
    "sock",
    "The sock thief",
    "Give them something else to pull.",
    "tug",
    "Play",
  ],
  ["nap", "The bed hog", "Your side is now their side.", "bed", "Rest"],
];
function Antics({ products, details, shop }) {
  const [index, set] = useState(0);
  const [file, title, copy, id, category] = crimes[index];
  const item = products.find((p) => p.id === id && p.stock);
  return (
    <section id="antics" className={"antics " + file}>
      <div className="container story">
        <div>
          <h2>Caught in the act</h2>
          <div className="tabs">
            {crimes.map(([pic, name], i) => (
              <button
                onClick={() => set(i)}
                key={pic}
                aria-pressed={i === index}
              >
                {name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="suggest" key={id}>
            <p>{copy}</p>
            <button
              className="primary"
              onClick={() => (item ? details(item) : shop(category))}
            >
              {item ? "See the fix" : "Shop " + category.toLowerCase()}
              <ArrowRight />
            </button>
          </div>
        </div>
        <img
          loading="lazy"
          width="621"
          height="621"
          src={"/" + file + ".webp"}
          alt={title}
          key={file}
        />
      </div>
    </section>
  );
}
function Share({ id }) {
  const [state, set] = useState("");
  const url =
    location.origin + "/merchandise?product=" + encodeURIComponent(id);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      set("copied");
    } catch {
      set("manual");
    }
  }
  return (
    <div className="share">
      {state === "manual" ? (
        <input
          aria-label="Product link"
          readOnly
          onFocus={(e) => e.target.select()}
          value={url}
        />
      ) : (
        <button className="link" onClick={copy}>
          <Link2 size={20} />
          {state === "copied" ? "Link copied" : "Copy link"}
        </button>
      )}
    </div>
  );
}
function Track({ initial }) {
  const [result, set] = useState(initial),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false);
  async function submit(data, action) {
    setBusy(true);
    setError("");
    try {
      const order = await api(action, data);
      set({ order, email: data.email });
      setConfirm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack">
      {result ? (
        <>
          {initial && (
            <p>
              Keep your order number and checkout email for tracking. This demo
              order is stored locally on the shop server.
            </p>
          )}
          <Status order={result.order} />
          {result.order.status === "Placed" &&
            (confirm ? (
              <div className="notice">
                <p>Cancel this order and release the items?</p>
                <div className="row">
                  <button disabled={busy} onClick={() => setConfirm(false)}>
                    Keep order
                  </button>
                  <button
                    className="danger"
                    disabled={busy}
                    onClick={() =>
                      submit(
                        { id: result.order.id, email: result.email },
                        "cancel",
                      )
                    }
                  >
                    Yes, cancel
                  </button>
                </div>
              </div>
            ) : (
              <button className="link" onClick={() => setConfirm(true)}>
                Cancel order
              </button>
            ))}
          <button
            onClick={() => {
              set(null);
              setError("");
              setConfirm(false);
            }}
          >
            Track another order
          </button>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            submit(Object.fromEntries(new FormData(e.currentTarget)), "track");
          }}
        >
          <Field
            label="Order number"
            name="id"
            placeholder="BP-…"
            defaultValue={saved("order", "")}
          />
          <Field label="Checkout email" name="email" type="email" />
          <button className="primary" disabled={busy}>
            Look up order
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
const help = [
  ["How much is shipping?", "₹99 within India. Free from ₹1,499."],
  ["How do I pay?", "Cash on delivery. Demo orders won’t ship."],
  [
    "Can I change my order?",
    "Use Track order to cancel before packing, then reorder.",
  ],
  ["What about returns?", "Demo orders have no deliveries or returns."],
];
function useSaved(key, init) {
  const [v, set] = useState(() => saved(key, init));
  useEffect(() => {
    remember(key, v);
  }, [key, v]);
  return [v, set];
}
export default function Store() {
  const [products, setProducts] = useState(null),
    [loadError, setLoadError] = useState(""),
    [category, setCategory] = useState("All"),
    [expanded, setExpanded] = useState(false),
    [sort, setSort] = useState("Featured");
  const [panel, setPanel] = useState(""),
    [item, select] = useState(null),
    [query, search] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [receipt, setReceipt] = useState(null);
  const [cart, put] = useSaved("cart", {}),
    [wishes, save] = useSaved("wishlist", []);
  const lock = useRef(false),
    back = useRef(""),
    address = useRef({});
  const list = products || [];
  async function refresh(first = false) {
    setLoadError("");
    try {
      const fresh = await api("products");
      setProducts(fresh);
      if (first === true) {
        const id = new URLSearchParams(location.search).get("product");
        if (location.search === "?track=1") {
          open("Track order");
          history.replaceState(null, "", "/merchandise");
        } else if (id) {
          const selected = fresh.find((p) => p.id === id);
          if (selected) details(selected);
          else {
            open("Product unavailable");
            setError("This item is no longer listed.");
          }
          history.replaceState(null, "", "/merchandise");
        }
      }
    } catch (err) {
      setLoadError(err.message);
    }
  }
  useEffect(() => {
    refresh(true);
  }, []);
  function open(name = "") {
    if (lock.current) return;
    if (!name) address.current = {};
    setError("");
    setPanel(name);
    if (name === "Search" && panel !== "Details") search("");
  }
  function shop(c = "All") {
    open();
    setCategory(c);
    setExpanded(true);
    setSort("Featured");
    requestAnimationFrame(() =>
      document.getElementById("shop").scrollIntoView(),
    );
  }
  function details(p) {
    back.current = panel;
    select(p);
    open("Details");
  }
  function toggle(id) {
    save((w) => (w.includes(id) ? w.filter((j) => j !== id) : [...w, id]));
  }
  const count = Object.values(cart).reduce((n, q) => n + q, 0);
  const items = Object.entries(cart).map(([id, quantity]) => ({
    ...(list.find((p) => p.id === id) || {
      id,
      name: "Unavailable item",
      price: 0,
      stock: 0,
    }),
    quantity,
  }));
  const subtotal = items.reduce((s, l) => s + l.price * l.quantity, 0),
    shipping = subtotal >= 1499 ? 0 : 99;
  const invalid = items.some((l) => l.quantity > l.stock);
  function change(id, q) {
    put((prev) => {
      const next = { ...prev };
      if (!q) delete next[id];
      else next[id] = q;
      return next;
    });
  }
  function add(p) {
    change(p.id, (cart[p.id] || 0) + 1);
    open("Bag");
  }
  function full(p) {
    return (cart[p.id] || 0) >= Math.min(p.stock, 25);
  }
  function heart(p) {
    return (
      <button
        aria-label={
          (wishes.includes(p.id)
            ? "Remove from wishlist: "
            : "Save to wishlist: ") + p.name
        }
        onClick={() => toggle(p.id)}
        className="icon heart"
        aria-pressed={wishes.includes(p.id)}
      >
        <Heart
          size={20}
          fill={wishes.includes(p.id) ? "currentColor" : "none"}
        />
      </button>
    );
  }
  function tiles(arr) {
    return (
      <div className="products">
        {arr.map((p) => (
          <article key={p.id}>
            <button className="picture" onClick={() => details(p)}>
              <img
                src={p.image}
                loading="lazy"
                width="600"
                height="600"
                alt=""
              />
              <span>{p.name}</span>
            </button>
            {heart(p)}
            <div className="row">
              <strong>{money(p.price)}</strong>
              <button
                className="icon quick"
                disabled={full(p)}
                aria-label={"Add " + p.name + " to bag"}
                onClick={() => add(p)}
              >
                {full(p) ? <Check size={20} /> : <Plus size={20} />}
              </button>
            </div>
            {!p.stock && <small>Sold out</small>}
          </article>
        ))}
      </div>
    );
  }
  const filtered = list.filter(
    (p) => category === "All" || p.category === category,
  );
  if (sort === "Lowest price") filtered.sort((a, b) => a.price - b.price);
  if (sort === "Highest price") filtered.sort((a, b) => b.price - a.price);
  const results = list.filter((p) =>
    panel === "Wishlist"
      ? wishes.includes(p.id)
      : [p.name, p.category, p.description]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
  );
  async function checkout(e) {
    e.preventDefault();
    if (lock.current || invalid || !items.length) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    const lines = items.map(({ id, quantity, price }) => ({
      id,
      quantity,
      price,
    }));
    try {
      const fingerprint = Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(JSON.stringify({ customer, lines })),
          ),
        ),
      ).join("-");
      const last = saved("checkout", {});
      const request =
        last.fingerprint === fingerprint ? last.request : crypto.randomUUID();
      remember("checkout", { request, fingerprint });
      const order = await api("orders", { customer, items: lines, request });
      address.current = {};
      remember("order", order.id);
      remember("checkout", {});
      put({});
      remember("cart", {});
      setReceipt({ order, email: customer.email });
      setPanel("Order placed");
      refresh();
    } catch (err) {
      setError(err.message);
      if (err.status === 409) {
        await refresh();
        setPanel("Bag");
      }
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return (
    <>
      <Header open={open} count={count} saved={wishes.length} shop={shop} />
      <main id="main">
        <Hero shop={shop} />
        <section className="container categories" id="categories">
          <div className="row">
            <h2>Shop by category</h2>
            <button className="link" onClick={() => shop()}>
              Shop all <ArrowUpRight size={20} />
            </button>
          </div>
          <div className="catGrid">
            {categories.map((c) => (
              <button key={c} onClick={() => shop(c)}>
                <img
                  width="600"
                  height="600"
                  loading="lazy"
                  src={"/" + c.toLowerCase() + ".webp"}
                  alt=""
                />
                <span>
                  {c}
                  <ArrowUpRight />
                </span>
              </button>
            ))}
          </div>
        </section>
        <Antics products={list} details={details} shop={shop} />
        <section id="shop" className="container inventory">
          <div className="row">
            <h2>
              {expanded
                ? category === "All"
                  ? "All gear"
                  : category + " gear"
                : "Pack picks"}
            </h2>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setExpanded(true);
              }}
            >
              {["Featured", "Lowest price", "Highest price"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="tabs">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                aria-pressed={c === category}
                onClick={() => shop(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {loadError ? (
            <p role="alert">
              {loadError} <button onClick={refresh}>Retry</button>
            </p>
          ) : !products ? (
            <p>Loading gear…</p>
          ) : !filtered.length ? (
            <p>Nothing in this collection right now.</p>
          ) : (
            tiles(expanded ? filtered : filtered.slice(0, 4))
          )}
          {!expanded && filtered.length > 4 && (
            <button className="primary more" onClick={() => setExpanded(true)}>
              View all gear <Plus size={20} />
            </button>
          )}
        </section>
        <Kits
          list={list}
          full={full}
          details={details}
          add={(kit) => {
            put((prev) => {
              const next = { ...prev };
              for (const p of kit) next[p.id] = (next[p.id] || 0) + 1;
              return next;
            });
            open("Bag");
          }}
        />
        <section className="questions">
          <div className="container">
            <h2>Dog parent questions</h2>
            <div>
              {help.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus size={20} />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <Guide topic="shop" kind="Contact" />
        <NextStops topic="merchandise" />
      </main>
      <footer>
        <div className="container row">
          <Logo />
          <button onClick={() => shop()}>Shop all</button>
          <button onClick={() => open("Our story")}>Our story</button>
          <button onClick={() => open("Wishlist")}>Wishlist</button>
          <button onClick={() => open("Track order")}>Track order</button>
          <a href="/admin">Staff login</a>
        </div>
      </footer>
      {panel && (
        <Dialog
          title={
            panel === "Details"
              ? item.name
              : panel === "Bag"
                ? "Your bag"
                : panel
          }
          close={() => open()}
        >
          {panel === "Menu" && (
            <nav className="colourMenu" aria-label="Shop menu">
              <MenuButton href="/adopt">Adopt a dog</MenuButton>
              <MenuButton action="All" onClick={() => shop()}>
                Shop all
              </MenuButton>
              {categories.map((c) => (
                <MenuButton key={c} action={c} onClick={() => shop(c)}>
                  {c}
                </MenuButton>
              ))}
              <MenuButton href="#antics" onClick={() => open()}>
                Caught in the act
              </MenuButton>
              {["Wishlist", "Our story", "Track order"].map((s) => (
                <MenuButton key={s} action={s} onClick={() => open(s)}>
                  {s}
                </MenuButton>
              ))}
            </nav>
          )}
          {panel === "Our story" && (
            <div className="stack">
              <img src="/sock.webp" alt="Golden retriever caught with a sock" />
              <p>
                Ohh My Dog India helps dogs find homes. Our shop is for dogs who
                sit on command and steal laundry the second you turn around. We
                pair each habit with something useful, from a two-knot tug to a
                bed big enough for the full flop.
              </p>
              <button className="primary" onClick={() => shop()}>
                Shop all gear
              </button>
            </div>
          )}
          {["Search", "Wishlist"].includes(panel) && (
            <div className="stack">
              {panel === "Search" && (
                <input
                  type="search"
                  aria-label="Find gear"
                  placeholder="Search collars, bowls, leads…"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              )}
              {results.length ? (
                tiles(results)
              ) : (
                <>
                  <p>
                    {panel === "Wishlist"
                      ? "Tap a heart to save gear here."
                      : "No matching gear. Try another search."}
                  </p>
                  <button className="primary" onClick={() => shop()}>
                    Shop all gear
                  </button>
                </>
              )}
            </div>
          )}
          {panel === "Details" && (
            <div className="stack">
              <img src={item.image} alt={item.name} />
              <div className="row">
                <strong>{money(item.price)}</strong>
                <Share id={item.id} />
                {heart(item)}
              </div>
              <p>{item.description}</p>
              <button
                className="primary"
                disabled={full(item)}
                onClick={() => add(item)}
              >
                {!item.stock
                  ? "Sold out"
                  : full(item)
                    ? "Bag limit reached"
                    : "Add to bag"}
              </button>
              {back.current && (
                <button onClick={() => open(back.current)}>
                  Back to {back.current.toLowerCase()}
                </button>
              )}
            </div>
          )}
          {panel === "Bag" && (
            <div className="stack">
              {!items.length ? (
                <>
                  <PawPrint size={40} />
                  <p>Your bag is empty. Even the crumbs are gone.</p>
                </>
              ) : (
                <>
                  {items.map((p) => (
                    <div key={p.id} className="cartLine">
                      {p.image && <img src={p.image} alt="" />}
                      <div>
                        <strong>{p.name}</strong>
                        <p>{money(p.quantity * p.price)}</p>
                        <div className="qty">
                          <button
                            aria-label="Decrease quantity"
                            disabled={p.quantity <= 1}
                            onClick={() => change(p.id, p.quantity - 1)}
                          >
                            <Minus size={16} />
                          </button>
                          {p.quantity}
                          <button
                            aria-label="Increase quantity"
                            disabled={full(p)}
                            onClick={() => change(p.id, p.quantity + 1)}
                          >
                            <Plus size={16} />
                          </button>
                          <button
                            aria-label={"Remove " + p.name}
                            onClick={() => change(p.id, 0)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        {p.stock < p.quantity && (
                          <p role="alert">
                            Only {p.stock} available. Adjust your bag.
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="row">
                    <strong>Subtotal</strong>
                    <strong>{money(subtotal)}</strong>
                  </div>
                  <p className="notice">
                    {shipping
                      ? "Add " + money(1499 - subtotal) + " for free shipping."
                      : "Shipping is free!"}
                  </p>
                  <button
                    className="primary"
                    disabled={invalid || !products}
                    onClick={() => open("Checkout")}
                  >
                    Checkout <ArrowRight />
                  </button>
                </>
              )}
              <button onClick={() => (items.length ? open() : shop())}>
                Continue shopping
              </button>
            </div>
          )}
          {panel === "Checkout" && (
            <form
              className="stack"
              onInput={(e) => {
                address.current[e.target.name] = e.target.value;
              }}
              onSubmit={checkout}
            >
              <p className="notice">
                Demo checkout for India. Use test details. No payment or
                delivery will be made.
              </p>
              <Field
                name="name"
                defaultValue={address.current.name}
                label="Full name"
                autoComplete="name"
                maxLength={80}
              />
              <Field
                type="email"
                name="email"
                defaultValue={address.current.email}
                label="Email"
                autoComplete="email"
                maxLength={180}
              />
              <Field
                type="tel"
                name="phone"
                defaultValue={address.current.phone}
                label="Mobile number"
                placeholder="10 digits"
                pattern="[6-9][0-9]{9}"
                autoComplete="tel-national"
              />
              <Field
                name="address"
                defaultValue={address.current.address}
                label="Street address"
                minLength={5}
                maxLength={240}
                autoComplete="street-address"
              />
              <Field
                name="city"
                defaultValue={address.current.city}
                label="City"
                autoComplete="address-level2"
                maxLength={70}
              />
              <Field
                name="state"
                defaultValue={address.current.state}
                label="State or union territory"
                autoComplete="address-level1"
                maxLength={70}
              />
              <Field
                name="pin"
                defaultValue={address.current.pin}
                label="PIN code"
                pattern="[1-9][0-9]{5}"
                inputMode="numeric"
                autoComplete="postal-code"
              />
              <Lines order={{ items, shipping, total: subtotal + shipping }} />
              <strong>Cash on delivery</strong>
              <button className="primary" disabled={busy}>
                {busy ? "Placing order…" : "Place order"}
              </button>
              <button type="button" disabled={busy} onClick={() => open("Bag")}>
                Back to bag
              </button>
            </form>
          )}
          {["Track order", "Order placed"].includes(panel) && (
            <Track initial={panel === "Order placed" ? receipt : null} />
          )}
          {error && <p role="alert">{error}</p>}
        </Dialog>
      )}
    </>
  );
}
