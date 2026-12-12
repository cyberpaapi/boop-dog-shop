import React, { useRef, useEffect } from "react";
import { X } from "lucide-react";
export const money = (n) => "₹" + n.toLocaleString("en-IN");
export function saved(key, init) {
  try {
    return JSON.parse(localStorage.getItem("boop." + key) ?? "null") ?? init;
  } catch {
    return init;
  }
}
export function remember(key, value) {
  try {
    localStorage.setItem("boop." + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export async function api(path, data) {
  let r;
  try {
    r = await fetch(
      "/api/" + path,
      data === undefined
        ? {}
        : {
            method: "POST",
            headers: {
              "X-Boop": "1",
              "Content-Type":
                data instanceof File ? data.type : "application/json",
            },
            body: data instanceof File ? data : JSON.stringify(data),
          },
    );
  } catch {
    throw Error("Connection lost. Check your network and retry.");
  }
  const result = await r
    .json()
    .catch(() => ({ error: "Store unavailable. Please try again." }));
  if (!r.ok || result.error)
    throw Object.assign(Error(result.error), { status: r.status });
  return result;
}
export function Dialog({ title, close, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    ref.current.querySelector(".panelBody").scrollTop = 0;
    ref.current.querySelector('input[type="search"]')?.focus();
  }, [title]);
  return (
    <dialog
      ref={ref}
      className={wide ? "panel wide" : "panel"}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="row panelHead">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="panelBody">{children}</div>
      </div>
    </dialog>
  );
}
export function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input required {...props} />
    </label>
  );
}
export function Lines({ order: o }) {
  return (
    <div className="stack">
      {o.items.map((p, i) => (
        <div className="row" key={i}>
          <span>
            {p.name} × {p.quantity}
          </span>
          <strong>{money(p.price * p.quantity)}</strong>
        </div>
      ))}
      <div className="row">
        <span>Shipping</span>
        {o.shipping ? money(o.shipping) : "Free"}
      </div>
      <div className="row total">
        <strong>Total</strong>
        <strong>{money(o.total)}</strong>
      </div>
    </div>
  );
}
export function Status({ order: o }) {
  return (
    <div className="stack">
      <div>
        <strong>{o.id}</strong>
        <p>{new Date(o.created).toLocaleString("en-IN")}</p>
      </div>
      <div className="notice">
        <strong>{o.status}</strong>
        {o.tracking && <p>Tracking reference: {o.tracking}</p>}
      </div>
      <Lines order={o} />
      <p>Cash on delivery</p>
    </div>
  );
}
