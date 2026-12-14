import React from "react";
import {
  ArrowUpRight,
  ArrowRight,
  PawPrint,
  Heart,
  ShoppingBag,
  BookOpen,
  Package,
  MapPinned,
  Phone,
  ClipboardList,
  Store,
} from "lucide-react";
import "./menu.css";

// Service and campaign portraits share their page colours. Utility actions use icons.
const destinations = {
  "/": ["var(--yellow)", "chutney-card"],
  "/adopt": ["#86dfe3", "biscuit"],
  "/merchandise": ["#ffb3c9", ShoppingBag],
  "/clinic": ["var(--sea)", "clinic-mobile"],
  "/spa": ["var(--bath)", "spa-mobile"],
  "/cafe": ["var(--coffee)", "cafe-mobile"],
  "/boarding": ["var(--stay)", "boarding-mobile"],
  "/applications": ["#a0ede2", ClipboardList],
  "/contact": ["#ffcab0", Phone],
  "/how-it-works": ["#ffe586", BookOpen],
  "/saved": ["#ddc4fa", Heart],
  "#visit-clinic": ["#bce6fb", MapPinned],
  "/animal-police": ["var(--sky)", "animal-police-mobile"],
  All: ["var(--yellow)", Store],
  Walk: ["#8ce0e6", "walk"],
  Play: ["var(--bath)", "play"],
  Dine: ["var(--coffee)", "dine"],
  Rest: ["var(--stay)", "rest"],
  "#antics": ["#ffdf7b", "sock"],
  Wishlist: ["var(--coffee)", Heart],
  "Our story": ["var(--color-paper-3)", BookOpen],
  "Track order": ["var(--sea)", Package],
};

export function MenuButton({ href, action, onClick, children, subtitle }) {
  const [tone, Badge] = destinations[href || action] || [
    "var(--cream)",
    PawPrint,
  ];
  const Tag = href ? "a" : "button";
  const current = href === (location.pathname.replace(/\/$/, "") || "/");
  const Arrow = href?.startsWith("/") ? ArrowUpRight : ArrowRight;
  return (
    <Tag
      className="menuButton"
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      style={{ "--menu-tone": tone }}
    >
      {typeof Badge === "string" ? (
        <img
          className="menuBadge"
          src={"/" + Badge + ".webp"}
          alt=""
          width="40"
          height="40"
        />
      ) : (
        <span aria-hidden="true" className="menuBadge">
          <Badge size={20} strokeWidth={2.2} />
        </span>
      )}
      <span>
        {children}
        {subtitle && <small>{subtitle}</small>}
      </span>
      {current ? (
        <PawPrint
          className="menuMark"
          size={21}
          aria-hidden="true"
          fill="currentColor"
        />
      ) : (
        <Arrow aria-hidden="true" className="menuMark" size={20} />
      )}
    </Tag>
  );
}
