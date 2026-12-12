import React, { useState } from "react";
import { ArrowUpRight, Heart, Menu, ArrowRight } from "lucide-react";
import { Logo } from "./Home";
import { Dialog } from "./common";
import { Interest } from "./Adoption";

export function Navigation({ state, links, home }) {
  const [panel, show] = useState("");
  const count = state.hearts.length;
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="mast portalNav">
        <div className="container top">
          <button
            className="openMenu"
            aria-label="Menu"
            onClick={() => show("menu")}
          >
            <Menu />
            <span>Menu</span>
          </button>
          <Logo />
          <div className="tools">
            <a
              className="icon link"
              href="/saved"
              aria-label={"Saved dogs, " + count}
            >
              <Heart fill={count ? "currentColor" : "none"} />
              {count || null}
            </a>
            <button
              className="primary requestLink"
              onClick={() => show("adopt")}
            >
              <span>Apply to adopt</span>
              <span>Adopt</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </header>
      {panel === "menu" && (
        <Dialog title="Menu" close={() => show("")}>
          <div className="portalLinks">
            {links
              .filter(([to]) => to !== "/animal-police")
              .map(([to, label]) => (
                <a href={to} key={to}>
                  {label}
                  <ArrowUpRight size={18} />
                </a>
              ))}
            <a href="/saved">
              Saved dogs <Heart size={18} />
            </a>
            {home && (
              <a href="#visit-clinic" onClick={() => show("")}>
                Jump to services <ArrowRight size={18} />
              </a>
            )}
            <a className="separateCause" href="/animal-police">
              Animal Police <small>Independent initiative</small>
            </a>
          </div>
        </Dialog>
      )}
      {panel === "adopt" && (
        <Interest
          choices={state.dogs}
          loading={state.loading}
          close={() => show("")}
        />
      )}
    </>
  );
}

export function Contact({ page = false }) {
  const [open, set] = useState(false);
  const Title = page ? "h1" : "h2";
  return (
    <section className="contact chapter" id="contact">
      <div className="container chapterWords">
        <div>
          <Title>Contact us</Title>
          <p>Ask about adoption, puppy counselling, a visit or a shop order.</p>
        </div>
        <div className="actions">
          <button className="primary" onClick={() => set(true)}>
            Send a message <ArrowRight size={19} />
          </button>
          <a className="link" href="/applications">
            Track request <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
      {open && <Interest kind="Contact" close={() => set(false)} />}
    </section>
  );
}
