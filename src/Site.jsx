import { Homecoming } from "./DogLife";
import React, { useRef, useState, useLayoutEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  PawPrint,
  Heart,
  Pause,
  Play,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { plans, Thought, NextStops, ContactDesk } from "./PupScenes";
import { Guide } from "./Guide";
import { Logo } from "./Home";
import { Navigation, Contact } from "./PortalNav";
import { Dogs, jumpToRequest, Profile, Tracking, useDogs } from "./Adoption";
import {
  Intro,
  FirstNight,
  Match,
  Showcases,
  QuickShop,
  useFeatured,
  animateChapters,
} from "./Chapters";
gsap.registerPlugin(ScrollTrigger);

const services = [
  [
    "clinic",
    "Clinic",
    "Let’s plan your dog’s next check-up together.",
    "Ask for a visit",
    "Tell us when you can visit and who you’re bringing. The team can discuss timings and what records to bring. This demo cannot provide urgent care or medical advice.",
    "A collie wearing a stethoscope",
  ],
  [
    "spa",
    "Spa",
    "A gentle groom, at a pace that suits your dog.",
    "Plan a groom",
    "Tell us about your dog’s coat, size and comfort with baths or brushes. Ask about available grooming options, the time needed and the cost before your visit.",
    "A white poodle in bubbles with a pink towel",
  ],
  [
    "cafe",
    "Cafe",
    "Meet friends over coffee and bring your dog along.",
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
  ["/contact", "Contact us"],
  ["/how-it-works", "How adoption works"],
];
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
function Hero({ paused, pause }) {
  const [boop, set] = useState(0);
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
          <p>Meet the puppies and dogs waiting for a home like yours.</p>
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
          aria-label={paused ? "Play page motion" : "Pause page motion"}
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
function Cause() {
  const [kind, set] = useState("Volunteer");

  return (
    <>
      <section className="cause">
        <div className="duo container">
          <div className="pan">
            <Thought topic="welfare" />
            <Portrait
              slug="animal-police"
              alt="A young indie dog looking up from a Mumbai street"
              priority
            />
          </div>
          <div className="stack">
            <h1>Animal Police</h1>
            <p>
              Animal Police is a separate welfare initiative that helps dogs
              find safe homes.
            </p>

            <p>
              Offer a temporary home while a dog waits for a family, or
              volunteer your time to help with adoption outreach.
            </p>
            <div className="actions">
              <button
                className="primary"
                onClick={() => {
                  set("Volunteer");
                  requestAnimationFrame(jumpToRequest);
                }}
              >
                Volunteer <ArrowRight size={20} />
              </button>
              <button
                className="link"
                onClick={() => {
                  set("Foster");
                  requestAnimationFrame(jumpToRequest);
                }}
              >
                Apply to foster <ArrowUpRight size={20} />
              </button>
            </div>
            <small>These demo forms don’t reach a rescue team.</small>
          </div>
        </div>
      </section>
      <Guide topic="welfare" kind={kind} setKind={set} />
    </>
  );
}
function Service({ service: [slug, name, intro, action, description, alt] }) {
  return (
    <>
      <section className={"servicePage " + slug}>
        <div className="container duo">
          <div className="stack">
            <h1>Ohh My Dog {name}</h1>
            <p>{intro}</p>
            <button className="primary" onClick={jumpToRequest}>
              {action}
              <ArrowRight size={20} />
            </button>
            <a href="#planner" className="link">
              {plans[slug].link} <ArrowUpRight size={19} />
            </a>
          </div>
          <div className="pan serviceHero">
            <Thought topic={slug} />
            <Portrait slug={slug} alt={alt} priority />
          </div>
        </div>
      </section>
      <Guide topic={slug} kind={name} intro={description} />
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
function PageMotion({ children, ready, paused, featured }) {
  const node = useRef();
  useLayoutEffect(() => {
    if (paused) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const root = node.current;
        if (!route) animateChapters(root);
        root
          .querySelectorAll(
            ".scene, .contactLayout, .trackLayout, .welcomeHome",
          )
          .forEach((section) => {
            const photo = section.querySelector(".snapshot");
            if (photo)
              gsap.from(photo, {
                scrollTrigger: {
                  trigger: section,
                  start: "clamp(top 97%)",
                  end: "clamp(center 56%)",
                  scrub: 0.4,
                },
                scale: 0.8,
                rotation: section.classList.contains("plan-spa") ? 19 : -14,
                yPercent: 9,
                ease: "back.out(1.2)",
              });
          });
        const guide = root.querySelector(".visitGuide");
        if (guide)
          gsap.from(guide.querySelectorAll(".tipIcon"), {
            scrollTrigger: { trigger: guide, start: "top 86%", once: true },
            rotation: -40,
            scale: 0.65,
            y: 14,
            stagger: 0.14,
            duration: 0.8,
            ease: "back.out(2)",
          });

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
    // A story, planner or FAQ can move the scroll triggers further down the page.
    const observer = new ResizeObserver(() => ScrollTrigger.refresh());
    observer.observe(node.current);
    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, [ready, paused, featured]);
  return (
    <main id="main" ref={node}>
      {children}
    </main>
  );
}
export default function Site() {
  const state = useDogs();
  const [subject, setSubject] = useState(
    route === "/contact" ? "Adoption" : "",
  );
  const [paused, pause] = useState(false);
  const items = useFeatured(!route);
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
      <Hero paused={paused} pause={pause} />
      <Intro />
      <Dogs state={state} home />
      <Match dogs={state.dogs} />
      <FirstNight Portrait={Portrait} />
      <Showcases services={services} Portrait={Portrait} />
      <QuickShop items={items} />
      <Contact />
    </>
  ) : route === "/adopt" || route === "/saved" ? (
    <Dogs state={state} onlySaved={route === "/saved"} />
  ) : route.startsWith("/adopt/") ? (
    <Profile state={state} id={route.split("/")[2]} />
  ) : route === "/applications" ? (
    <Tracking />
  ) : route === "/how-it-works" ? (
    <>
      <Steps />
      <Homecoming />
    </>
  ) : route === "/animal-police" ? (
    <Cause />
  ) : route === "/contact" ? (
    <ContactDesk
      subject={subject}
      onChange={setSubject}
      onPick={(name) => {
        setSubject(name);
        jumpToRequest();
      }}
    />
  ) : service ? (
    <Service service={service} />
  ) : (
    <a href="/">Return home</a>
  );
  return (
    <div
      className={
        !route
          ? paused
            ? "portal journey paused"
            : "portal journey"
          : "portal"
      }
    >
      <Navigation state={state} home={!route} links={links} />
      <PageMotion ready={state.loading} paused={paused} featured={items.length}>
        {page}
        {(!route || route === "/contact") && (
          <Guide
            topic="contact"
            kind="Contact"
            subject={subject}
            onSubject={setSubject}
          />
        )}
        {["/how-it-works", "/adopt", "/saved"].includes(route) && (
          <Guide
            topic="adopt"
            kind="Adopt"
            choices={
              route === "/saved" &&
              state.dogs.some((d) => state.hearts.includes(d.id))
                ? state.dogs.filter((d) => state.hearts.includes(d.id))
                : state.dogs
            }
            loading={state.loading}
          />
        )}
        {route.startsWith("/adopt/") && !state.loading && (
          <Guide
            topic="adopt"
            kind="Adopt"
            dog={state.dogs.find((d) => d.id === route.split("/")[2])}
            choices={state.dogs}
          />
        )}
        <NextStops
          topic={route.startsWith("/adopt/") ? "profile" : route.slice(1)}
        />
      </PageMotion>
      <footer>
        <div className="container">
          <Logo />
          <div className="footLinks">
            {links
              .filter(([to]) => to !== "/animal-police")
              .map(([to, name]) => (
                <a key={to} href={to}>
                  {name}
                </a>
              ))}
            <a href="/admin">Staff login</a>
          </div>
          <a href="/animal-police" className="separateCause">
            Animal Police <ArrowUpRight size={18} />{" "}
            <small>Independent initiative</small>
          </a>
        </div>
      </footer>
    </div>
  );
}
