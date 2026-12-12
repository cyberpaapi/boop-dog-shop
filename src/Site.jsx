import React, { useRef, useState, useLayoutEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  PawPrint,
  ChevronDown,
  Menu,
  Heart,
  Pause,
  Play,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Logo } from "./Home";
import { Dialog } from "./common";
import { Dogs, Interest, Profile, Tracking, useDogs } from "./Adoption";
gsap.registerPlugin(ScrollTrigger);

const services = [
  [
    "clinic",
    "Clinic",
    "A check-up for the pup who suspects every car ride ends at the vet.",
    "Ask for a visit",
    "Tell us when you can visit and who you’re bringing. The team can discuss timings and what records to bring. This demo cannot provide urgent care or medical advice.",
    "A collie wearing a stethoscope",
  ],
  [
    "spa",
    "Spa",
    "For dogs who roll in mud faster than you can say “please don’t.”",
    "Plan a groom",
    "Tell us about your dog’s coat, size and comfort with baths or brushes. Ask about available grooming options, the time needed and the cost before your visit.",
    "A white poodle in bubbles with a pink towel",
  ],
  [
    "cafe",
    "Cafe",
    "Coffee for you. An entire room of potential best friends for your dog.",
    "Plan a cafe visit",
    "Planning a visit to Cafe PeFe in Mumbai? Share the number of people and dogs in your group. Ask about entry, seating and current house rules before you travel.",
    "A corgi in sunglasses at a cafe table",
  ],
  [
    "boarding",
    "Boarding",
    "A place to stay while their favourite human is away.",
    "Check your dates",
    "Pick your arrival and departure dates. Share your dog’s feeding routine, sleeping habits and how they get on with other dogs. The team can then check space and discuss the stay.",
    "A sleepy Labrador resting on striped pillows",
  ],
];
const route = location.pathname.replace(/\/$/, "");
const links = [
  ["/", "Ohh My Dog India"],
  ["/adopt", "Adopt a dog"],
  ["/merchandise", "Merchandise"],
  ...services.map(([slug, name]) => ["/" + slug, "Ohh My Dog " + name]),
  ["/animal-police", "Animal Police"],
  ["/applications", "Track request"],
  ["/how-it-works", "How adoption works"],
];
function Navigation({ count }) {
  const [menu, show] = useState(false),
    [sub, set] = useState(false);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="mast portalNav">
        <div className="container top">
          <button
            className="mobile icon"
            aria-label="Menu"
            onClick={() => show(true)}
          >
            <Menu />
          </button>
          <Logo />
          <nav aria-label="Main">
            <a href="/adopt">Adopt a dog</a>
            <div
              className="dropdown"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) set(false);
              }}
              onKeyDown={(e) => e.key === "Escape" && set(false)}
            >
              <button aria-expanded={sub} onClick={() => set(!sub)}>
                Services <ChevronDown size={16} />
              </button>
              {sub && (
                <div className="options">
                  {links.slice(3, 7).map(([to, name]) => (
                    <a key={to} href={to}>
                      {name}
                    </a>
                  ))}
                </div>
              )}
            </div>
            <a href="/merchandise">Merchandise</a>
            <a href="/animal-police">Animal Police</a>
          </nav>
          <div className="tools">
            <a
              className="icon link"
              href="/saved"
              aria-label={"Saved dogs, " + count}
            >
              <Heart fill={count ? "currentColor" : "none"} />
              {count || null}
            </a>
            <a href="/applications" className="primary requestLink">
              Track request
            </a>
          </div>
        </div>
      </header>
      {menu && (
        <Dialog title="Menu" close={() => show(false)}>
          <div className="stack menu">
            {links.map(([to, name]) => (
              <a key={to} href={to}>
                {name}
              </a>
            ))}
            <a href="/saved">Saved dogs</a>
          </div>
        </Dialog>
      )}
    </>
  );
}
function Portrait({ slug, alt, priority = false }) {
  return (
    <picture>
      <source media="(max-width:760px)" srcSet={"/" + slug + "-mobile.webp"} />
      <img
        src={"/" + slug + ".webp"}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}
function Bands() {
  return (
    <svg
      aria-hidden="true"
      className="bands"
      viewBox="0 0 1000 700"
      preserveAspectRatio="none"
    >
      {["--tangerine", "--stripe", "--cream", "--teal"].map((color, i) => (
        <path
          key={color}
          d="M-35 870 C 208 342 540 850 738 355 S 1050 150 1132 -40"
          fill="none"
          stroke={"var(" + color + ")"}
          strokeWidth="59"
          transform={"translate(" + i * 39 + " " + i * 42 + ")"}
        />
      ))}
    </svg>
  );
}
function Hero() {
  const [boop, set] = useState(0),
    [paused, pause] = useState(false);
  const stage = useRef();
  useLayoutEffect(() => {
    if (paused) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const el = stage.current;
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".pupEntrance", {
          duration: 1.05,
          yPercent: 52,
          rotation: -10,
          scale: 0.72,
          transformOrigin: "center bottom",
          ease: "back.out(1.35)",
        })
          .from(
            ".lead > *",
            { duration: 0.68, y: 35, opacity: 0, stagger: 0.09 },
            0.06,
          )
          .from(
            ".twinkle",
            {
              scale: 0,
              rotation: -95,
              duration: 0.55,
              stagger: 0.08,
              ease: "back.out(2)",
            },
            0.45,
          );
        gsap.to(".twinkle", {
          scale: 0.76,
          rotation: 22,
          yoyo: true,
          repeat: -1,
          stagger: 0.31,
          ease: "sine.inOut",
          duration: 1.45,
          delay: 1.5,
        });
        const zoom = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: () =>
              "top " + document.querySelector(".portalNav").offsetHeight + "px",
            end: "bottom 6%",
            scrub: 0.48,
          },
          defaults: { ease: "none" },
        });
        zoom
          .to(
            ".zoomLens",
            {
              scale: 1.64,
              yPercent: 15,
              transformOrigin: "55% 43%",
              duration: 1,
            },
            0,
          )
          .to(
            ".bands",
            { xPercent: -14, yPercent: -12, scale: 1.22, duration: 1 },
            0,
          )
          .to(".sparkles", { rotation: -17, yPercent: -25, duration: 1 }, 0)
          .to(".lead", { yPercent: -18, duration: 1 }, 0);
        const follow = gsap.quickTo(el.querySelector(".dogFocus"), "rotation", {
          duration: 0.7,
          ease: "power2.out",
        });
        const move = (e) => {
          if (e.pointerType === "mouse")
            follow(5 * (e.clientX / window.innerWidth - 0.5));
        };
        const leave = () => follow(0);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      },
      stage,
    );
    return () => mm.revert();
  }, [paused]);
  return (
    <section className="sniff" ref={stage}>
      <div className="stage container">
        <Bands />
        <div className="lead">
          <h1>
            Love at
            <br />
            first sniff.
          </h1>
          <p>Adopt a dog who’s just your kind of weird.</p>
          <div className="actions">
            <a className="primary" href="/adopt">
              <PawPrint fill="currentColor" size={21} />
              Meet the dogs
            </a>
            <a className="link" href="/how-it-works">
              How it works <ArrowUpRight size={19} />
            </a>
          </div>
        </div>
        <div className="spotlight">
          <div className="sparkles" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <svg key={i} className="twinkle" viewBox="0 0 64 64">
                <path
                  d="M32 0 Q35 29 64 32 Q35 35 32 64 Q29 35 0 32 Q29 29 32 0Z"
                  fill="currentColor"
                />
              </svg>
            ))}
          </div>
          <div className="zoomLens">
            <div className="pupEntrance">
              <div className="dogFocus">
                <Portrait
                  slug="chutney"
                  alt="A grinning indie dog in a red bandana reaching for the camera"
                  priority
                />
                <button
                  aria-label="Boop the nose"
                  className="nose"
                  title="Boop my nose!"
                  onClick={() => set((n) => n + 1)}
                >
                  {boop > 0 && (
                    <span key={boop}>
                      <Heart fill="currentColor" size={70} />
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
        <button
          className="pauseMotion round"
          onClick={() => pause(!paused)}
          aria-label={paused ? "Play hero motion" : "Pause hero motion"}
        >
          {paused ? (
            <Play fill="currentColor" size={17} />
          ) : (
            <Pause fill="currentColor" size={17} />
          )}
        </button>
      </div>
    </section>
  );
}
function Services() {
  return (
    <section className="services container">
      <h2>Dog days, sorted.</h2>
      <div className="catalog">
        {services.map(([slug, name, , , , alt]) => (
          <a href={"/" + slug} className={"service " + slug} key={slug}>
            <div className="pan">
              <Portrait slug={slug} alt={alt} />
            </div>
            <div className="row">
              <h3>Ohh My Dog {name}</h3>
              <ArrowUpRight />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
function Cause({ page = false }) {
  const [kind, set] = useState("");
  const Title = page ? "h1" : "h2";
  return (
    <section className="cause">
      <div className="duo container">
        <div className="pan">
          <Portrait
            slug="animal-police"
            alt="A young indie dog looking up from a Mumbai street"
            priority={page}
          />
        </div>
        <div className="stack">
          <Title>Animal Police</Title>
          <p>
            Our animal welfare NGO brings people together to help dogs find safe
            homes.
          </p>
          {page ? (
            <>
              <p>
                Offer a temporary home while a dog waits for a family, or
                volunteer your time to help with adoption outreach.
              </p>
              <div className="actions">
                <button className="primary" onClick={() => set("Volunteer")}>
                  Volunteer <ArrowRight size={20} />
                </button>
                <button className="link" onClick={() => set("Foster")}>
                  Apply to foster <ArrowUpRight size={20} />
                </button>
              </div>
              <small>These demo forms don’t reach a rescue team.</small>
            </>
          ) : (
            <a className="primary" href="/animal-police">
              Get involved <ArrowRight />
            </a>
          )}
        </div>
      </div>
      {kind && <Interest kind={kind} close={() => set("")} />}
    </section>
  );
}
function Service({ service: [slug, name, intro, action, description, alt] }) {
  const [form, show] = useState(false);
  return (
    <>
      <section className={"servicePage " + slug}>
        <div className="container duo">
          <div className="stack">
            <h1>Ohh My Dog {name}</h1>
            <p>{intro}</p>
            <button className="primary" onClick={() => show(true)}>
              {action}
              <ArrowRight size={20} />
            </button>
          </div>
          <div className="pan">
            <Portrait slug={slug} alt={alt} priority />
          </div>
        </div>
      </section>
      <div className="container planning">
        <h2>Before you {slug === "boarding" ? "pack" : "visit"}</h2>
        <p>{description}</p>
        <a className="link" href="/applications">
          Track a request <ArrowUpRight size={20} />
        </a>
      </div>
      {form && <Interest kind={name} close={() => show(false)} />}
    </>
  );
}
function Steps() {
  return (
    <section className="container steps">
      <h1>How adoption works</h1>
      <div className="duo">
        <div className="stack">
          <h2>Find a good fit</h2>
          <p>
            Read each dog’s story. Think about how their size, energy and
            routine would fit into your day. Tap the heart to save your
            favourites.
          </p>
          <h2>Introduce yourself</h2>
          <p>
            Apply from a dog’s profile. Tell the team about your home and your
            routine. Keep the reference to check your progress.
          </p>
          <h2>Meet the dog</h2>
          <p>
            If the match looks promising, the team can arrange a meeting. Ask
            about the dog’s habits, care needs and what comes next before
            committing.
          </p>
          <a className="primary" href="/adopt">
            Meet the dogs <ArrowRight />
          </a>
        </div>
        <div className="pan">
          <img src="/biscuit.webp" alt="Biscuit with one ear up" />
        </div>
      </div>
    </section>
  );
}
function PageMotion({ children, ready }) {
  const node = useRef();
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const root = node.current;
        root
          .querySelectorAll(".mug, .pan, .profilePhoto")
          .forEach((panel, i) => {
            const image = panel.querySelector("img");
            gsap.fromTo(
              image,
              { scale: 1.24 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "clamp(top 98%)",
                  end: "clamp(center 48%)",
                  scrub: 0.45,
                },
              },
            );
            if (panel.classList.contains("mug"))
              gsap.from(panel, {
                y: 38,
                rotate: i % 2 === 0 ? -3 : 3,
                duration: 0.75,
                delay: 0.06 * (i % 4),
                ease: "power3.out",
                scrollTrigger: {
                  trigger: panel.parentElement,
                  start: "top 94%",
                  once: true,
                },
              });
          });
      },
      node,
    );
    document.fonts.ready.then(() => {
      if (node.current) ScrollTrigger.refresh();
    });
    return () => mm.revert();
  }, [ready]);
  return (
    <main id="main" ref={node}>
      {children}
    </main>
  );
}
export default function Site() {
  const state = useDogs();
  const service = services.find(([slug]) => route === "/" + slug);
  const title = links.find(([to]) => to === route)?.[1] || "Saved dogs";
  useLayoutEffect(() => {
    if (!route.startsWith("/adopt/"))
      document.title = !route
        ? "Ohh My Dog India | Adopt a dog"
        : title + " | Ohh My Dog India";
  }, [title]);
  const page = !route ? (
    <>
      <Hero />
      <Dogs state={state} home />
      <Cause />
      <Services />
    </>
  ) : route === "/adopt" || route === "/saved" ? (
    <Dogs state={state} onlySaved={route === "/saved"} />
  ) : route.startsWith("/adopt/") ? (
    <Profile state={state} id={route.split("/")[2]} />
  ) : route === "/applications" ? (
    <Tracking />
  ) : route === "/how-it-works" ? (
    <Steps />
  ) : route === "/animal-police" ? (
    <Cause page />
  ) : service ? (
    <Service service={service} />
  ) : (
    <a href="/">Return home</a>
  );
  return (
    <div className="portal">
      <Navigation count={state.hearts.length} />
      <PageMotion ready={state.loading}>{page}</PageMotion>
      <footer>
        <div className="container">
          <Logo />
          <div className="footLinks">
            {links.map(([to, name]) => (
              <a key={to} href={to}>
                {name}
              </a>
            ))}
            <a href="/admin">Staff login</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
