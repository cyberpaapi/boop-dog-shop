import { MenuButton } from "./MenuButton";
import React, { useState, useRef } from "react";
import {
  Truck,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ShoppingBag,
  Search,
  Heart,
  Menu,
} from "lucide-react";
export const categories = ["Walk", "Play", "Dine", "Rest"];
export function Logo() {
  return (
    <a className="logo brand" href="/" aria-label="Ohh My Dog India">
      <img src="/ohh-my-dog.jpg" width="510" height="343" alt="Ohh My Dog" />
    </a>
  );
}
export function Header({ open, count, saved = 0, shop }) {
  const [menu, set] = useState(false);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside className="promo">
        <strong>Merchandise</strong>
        <Truck size={20} /> Free shipping on orders of ₹1,499 and up
      </aside>
      <header className="mast">
        <div className="container top">
          <button
            aria-label="Menu"
            className="mobile icon"
            onClick={() => open("Menu")}
          >
            <Menu />
          </button>
          <Logo />
          <nav aria-label="Main">
            <div
              className="dropdown"
              onKeyDown={(e) => e.key === "Escape" && set(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) set(false);
              }}
            >
              <button aria-expanded={menu} onClick={() => set(!menu)}>
                Shop <ChevronDown size={16} />
              </button>
              {menu && (
                <div className="options">
                  {["All", ...categories].map((c) => (
                    <MenuButton
                      action={c}
                      key={c}
                      onClick={() => {
                        set(false);
                        shop(c);
                      }}
                    >
                      {c === "All" ? "Shop all" : c}
                    </MenuButton>
                  ))}
                </div>
              )}
            </div>
            <a href="/adopt">Adopt a dog</a>
            <a href="#antics">Caught in the act</a>
            <button onClick={() => open("Track order")}>Track order</button>
          </nav>
          <div className="tools">
            <button
              className="icon"
              aria-label="Search"
              onClick={() => open("Search")}
            >
              <Search />
            </button>
            <button
              className="icon wish"
              aria-label="Wishlist"
              onClick={() => open("Wishlist")}
            >
              <Heart fill={saved ? "currentColor" : "none"} />
            </button>
            <button
              className="bag"
              onClick={() => open("Bag")}
              aria-label={"Bag, " + count + " items"}
            >
              <ShoppingBag size={20} />
              <span>Bag</span>
              <b>{count}</b>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
const slides = [
  [
    "retro",
    "Everyday",
    "dog gear.",
    "For morning walks, muddy paws and afternoons at the park.",
    "All",
    "Golden retriever in turquoise sunglasses and a red bandana",
  ],
  [
    "lilac",
    "Ready, set,",
    "fetch!",
    "Bouncy balls and braided tugs for one more round.",
    "Play",
    "Golden retriever proudly holding an orange ball",
  ],
  [
    "mint",
    "Dinner is",
    "served.",
    "Bowls for slow grazers and speedy eaters.",
    "Dine",
    "Dalmatian licking his nose",
  ],
  [
    "sun",
    "Walk this",
    "way.",
    "Bright collars and leads for every sniff stop.",
    "Walk",
    "Beagle wearing a blue collar",
  ],
];
export function Hero({ shop }) {
  const [index, choose] = useState(0),
    start = useRef(0),
    [boops, boop] = useState(0);
  const [photo, title, line, copy, category, alt] = slides[index];
  function change(d) {
    choose((index + d + slides.length) % slides.length);
    boop(0);
  }
  return (
    <section
      className={"hero " + photo}
      aria-label="Featured collections"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 65) change(dx < 0 ? 1 : -1);
      }}
    >
      <div className="poster">
        <div className="photo" key={photo}>
          <picture>
            <source
              media="(max-width:760px)"
              srcSet={"/" + photo + "-mobile.webp"}
            />
            <img src={"/" + photo + ".webp"} alt={alt} fetchPriority="high" />
          </picture>
          <button
            className="nose"
            title="Boop my nose!"
            aria-label="Boop the nose"
            onClick={() => boop(boops + 1)}
          >
            {boops > 0 && (
              <span key={boops}>
                <Heart fill="currentColor" size={48} />
              </span>
            )}
          </button>
        </div>
        <div className="container heroInside">
          <div className="caption" aria-live="polite" key={title}>
            <h1>
              {title}
              <br />
              {line}
            </h1>
            <p>{copy}</p>
            <button className="primary" onClick={() => shop(category)}>
              {category === "All"
                ? "Shop all gear"
                : category === "Dine"
                  ? "Shop bowls"
                  : category === "Walk"
                    ? "Shop walk gear"
                    : "Shop toys"}
              <ArrowRight />
            </button>
          </div>
          <div className="slider">
            <button
              aria-label="Previous slide"
              onClick={() => change(-1)}
              className="round"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="dots">
              {slides.map(([name], i) => (
                <button
                  key={name}
                  aria-label={"Show slide " + (i + 1)}
                  aria-pressed={i === index}
                  onClick={() => {
                    boop(0);
                    choose(i);
                  }}
                />
              ))}
            </div>
            <button
              aria-label="Next slide"
              onClick={() => change(1)}
              className="round"
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
