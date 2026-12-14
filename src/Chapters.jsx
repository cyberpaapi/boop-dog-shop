import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Heart,
  Sun,
  Cloud,
  Moon,
  Star,
  PawPrint,
} from "lucide-react";
import { gsap } from "gsap";
import { api, money } from "./common";
import { age } from "./Adoption";

const rhythms = [
  ["Low", "Quiet days", Cloud],
  ["Moderate", "Daily walks", Sun],
  ["High", "Long adventures", PawPrint],
];

export function Intro() {
  return (
    <section className="intro chapter" id="about">
      <div className="container">
        <div className="introPhotos">
          <div className="sittingBeagle">
            <img
              src="/beagle-sit.webp"
              alt="A seated beagle tilting his head and looking right at you"
              width="1086"
              height="1448"
              loading="lazy"
            />
          </div>
          <figure className="weeBreak">
            <img
              src="/pee.webp"
              alt="A beagle lifting a leg beside a red fire hydrant"
              width="621"
              height="621"
              loading="lazy"
            />
            <figcaption>On a wee break</figcaption>
          </figure>
        </div>
        <div className="chapterWords">
          <h2>
            Who, me?
            <br />
            <em>What hydrant?</em>
          </h2>
          <p>
            We’re Ohh My Dog India. We help families meet puppies and dogs in
            Mumbai. We’ll talk through your routine, arrange a first meeting and
            help you settle in together.
          </p>
          <p>
            After adoption, you can ask us about feeding, behaviour and life
            with a new puppy.
          </p>
          <div className="actions">
            <a className="primary" href="/adopt">
              Find a dog <ArrowRight size={20} />
            </a>
            <a className="link" href="/contact">
              Talk to us <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Match({ dogs }) {
  const [pick, setPick] = useState("Moderate");
  const [index, setIndex] = useState(0);
  const available = rhythms.filter(([value]) =>
    dogs.some((d) => d.energy === value),
  );
  if (!available.length) return null;
  const energy =
    available.find(([value]) => value === pick)?.[0] || available[0][0];
  const group = dogs.filter((d) => d.energy === energy).reverse();
  const dog = group[index % group.length];
  return (
    <section className="match chapter" aria-labelledby="matchTitle">
      <div className="container matchGrid">
        <div className="chapterWords">
          <h2 id="matchTitle">
            Find your <br />
            pace.
          </h2>
          <p>What kind of day would you like to share with a dog?</p>
          <div className="rhythms" role="group" aria-label="Preferred activity">
            {available.map(([value, label, Icon]) => (
              <button
                key={value}
                aria-pressed={value === energy}
                onClick={() => {
                  setPick(value);
                  setIndex(0);
                }}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
          <a href="/how-it-works" className="link">
            How adoption works <ArrowUpRight size={19} />
          </a>
        </div>
        <div className="matchDeck">
          <div className="dogStack">
            <Heart
              className="matchHeart"
              aria-hidden="true"
              fill="currentColor"
            />
            <div aria-live="polite">
              <a className="matchPhoto" href={"/adopt/" + dog.id} key={dog.id}>
                <img
                  loading="lazy"
                  src={dog.image}
                  width="520"
                  height="520"
                  alt={dog.breed}
                />
                <span>
                  <strong>Meet {dog.name}</strong>
                  <ArrowUpRight />
                </span>
                <small>
                  {age(dog.months)} · {dog.energy} energy · {dog.city}
                </small>
              </a>
            </div>
          </div>
          {group.length > 1 && (
            <div className="matchSwitch">
              <button
                className="round"
                aria-label="Previous dog"
                onClick={() =>
                  setIndex((i) => (i + group.length - 1) % group.length)
                }
              >
                <ArrowLeft size={21} />
              </button>
              <span>
                {(index % group.length) + 1} of {group.length}
              </span>
              <button
                className="round"
                aria-label="Next dog"
                onClick={() => setIndex((i) => (i + 1) % group.length)}
              >
                <ArrowRight size={21} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const homeMoments = [
  [
    "Arrival",
    "The grand tour can wait.",
    "Choose one quiet spot for a bowl, a bed and the homecoming committee. Ask the carer which familiar things can come along.",
  ],
  [
    "Bedtime",
    "The snoring starts here.",
    "Where did your pup sleep last night? Ask about their bedtime routine and decide who’s on duty for late-night trips outside.",
  ],
  [
    "Morning",
    "Who’s got the lead?",
    "Make a plan over breakfast. Agree who handles the first walk, who’s home at lunchtime and when to check in with the adoption team.",
  ],
];
export function FirstNight({ Portrait }) {
  const [index, choose] = useState(1);
  const [, title, story] = homeMoments[index];
  return (
    <section className="chapter firstNight">
      <div className="container midnight">
        <div className="sleeping">
          <Portrait
            slug="dream"
            alt="A golden puppy asleep on its back, paws in the air"
          />
          <div aria-hidden="true">
            <i>z</i>
            <i>z</i>
            <i>z</i>
          </div>
        </div>
        <div className="chapterWords">
          <h2>First night home.</h2>
          <div
            className="pickRow"
            role="group"
            aria-label="First day with a dog"
          >
            {homeMoments.map(([label], i) => (
              <button
                key={label}
                onClick={() => choose(i)}
                aria-pressed={index === i}
              >
                {label}
              </button>
            ))}
          </div>
          <div key={title} aria-live="polite" className="choiceCopy">
            <h3>{title}</h3>
            <p>{story}</p>
          </div>
          <a className="link" href="/how-it-works">
            Plan the homecoming <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

const details = {
  clinic: [
    "Plan a visit",
    "Ask about a check-up, share a preferred time and find out what to bring along.",
  ],
  spa: [
    "Explore grooming",
    "From a first bath to a regular trim, tell us what keeps your dog comfortable.",
  ],
  cafe: [
    "Plan a cafe visit",
    "Bring your dog along for coffee with friends. Let us know how many people and pups are coming.",
  ],
  boarding: [
    "Check your dates",
    "Tell us about bedtime, favourite walks and mealtimes so we can plan a stay around your dog.",
  ],
};
function Doodles({ slug }) {
  if (slug === "clinic")
    return (
      <svg className="pulse" viewBox="0 0 260 114" aria-hidden="true">
        <path
          pathLength="1"
          d="M3 62H41L57 40 75 101 99 11 124 75 139 62H176C141 35 189 10 199 39 221 5 251 39 199 78L176 62"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  if (slug === "spa")
    return (
      <div className="suds" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    );
  if (slug === "cafe")
    return (
      <svg viewBox="0 0 150 190" className="aroma" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            pathLength="1"
            d="M24 175 C -28 98 95 113 28 20"
            transform={"translate(" + i * 41 + " " + (i === 1 ? -15 : 10) + ")"}
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="6"
            fill="none"
          />
        ))}
      </svg>
    );
  return (
    <div className="night" aria-hidden="true">
      <Moon fill="currentColor" />
      <Star />
      <Star />
      <Star />
    </div>
  );
}
export function Showcases({ services, Portrait }) {
  return (
    <div className="careChapters">
      {services.map(([slug, name, , , , alt], i) => (
        <section
          className={"careChapter chapter " + slug + (i % 2 ? " reverse" : "")}
          key={slug}
          id={"visit-" + slug}
          aria-label={"Ohh My Dog " + name}
        >
          <div className="chapterFrame">
            <div className="chapterArt">
              <Portrait slug={slug} alt={alt} />
              <Doodles slug={slug} />
            </div>
            <div className="container chapterLayout">
              <div className="chapterWords">
                <h2>
                  <span>Ohh My Dog </span>
                  {name}
                </h2>
                <p>{details[slug][1]}</p>
                <a className="primary" href={"/" + slug}>
                  {details[slug][0]}
                  <ArrowRight size={21} />
                </a>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

const poses = [
  ["bags", "squat", "A French bulldog squatting"],
  ["leash", "pee", "A beagle lifting his leg at a hydrant"],
  ["tug", "sock", "A retriever holding a sock"],
  ["bed", "nap", "A dog snoozing with all four paws up"],
];
export function useFeatured(enabled) {
  const [items, set] = useState([]);
  useEffect(() => {
    if (!enabled) return;
    let mounted = true;
    api("products")
      .then((list) => {
        if (!mounted) return;
        const stock = list.filter((p) => p.stock > 0);
        const features = poses
          .map(([id, pose, alt]) => {
            const product = stock.find((p) => p.id === id);
            return product && { ...product, pose, alt };
          })
          .filter(Boolean);
        set(
          [
            ...features,
            ...stock.filter((p) => !features.some((f) => f.id === p.id)),
          ].slice(0, 4),
        );
      })
      .catch(() => {
        if (mounted) set([]);
      });
    return () => {
      mounted = false;
    };
  }, [enabled]);
  return items;
}
export function QuickShop({ items }) {
  return (
    <section className="quickShop chapter" id="merchandise">
      <div className="container">
        <div className="row chapterWords">
          <div>
            <h2>Merchandise</h2>
            <p>For walks, playtime and everything in between.</p>
          </div>
          <a className="primary" href="/merchandise">
            Shop all gear <ArrowRight size={20} />
          </a>
        </div>
        <div className="doggrid">
          {items.map((item) => (
            <a
              key={item.id}
              href={"/merchandise?product=" + encodeURIComponent(item.id)}
              className="pick"
            >
              <div className="pickPicture">
                {item.pose && (
                  <img
                    loading="lazy"
                    width="600"
                    height="600"
                    src={"/" + item.pose + ".webp"}
                    alt={item.alt}
                  />
                )}
                <img
                  className={item.pose ? "cutout" : ""}
                  loading="lazy"
                  width="600"
                  height="600"
                  src={item.image}
                  alt={item.name}
                />
              </div>
              <span>
                {item.name}
                <ArrowUpRight size={20} />
              </span>
              <strong>{money(item.price)}</strong>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// Animate inside stable document sections. Short sticky holds let a portrait
// settle and the copy arrive without trapping the wheel or touch gestures.
export function animateChapters(root) {
  const all = (node, selector) => [...node.querySelectorAll(selector)];
  const travel = (panel, from, to, scrub = 0.22) =>
    gsap.timeline({
      defaults: { ease: "power2.out", duration: 1 },
      scrollTrigger: {
        trigger: panel,
        start: "clamp(top " + from + ")",
        end: "clamp(top " + to + ")",
        scrub,
        invalidateOnRefresh: true,
      },
    });
  all(root, ".chapter").forEach((panel) => {
    const side = panel.classList.contains("reverse") ? -1 : 1;
    const words = all(panel, ".chapterWords > *");
    const frame = panel.querySelector(".chapterFrame");
    if (frame) {
      const photo = panel.querySelector("img");
      const arrive = travel(panel, "87%", "2%");
      const show = travel(panel, "52%", "1%");
      const hold = travel(panel, "30%", "-32%");
      const leave = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: panel,
          start: "center 25%",
          end: "bottom 8%",
          scrub: true,
        },
      });
      show.from(
        words,
        { opacity: 0, xPercent: -9 * side, y: 32, stagger: 0.12 },
        0,
      );
      leave
        .to(
          panel.querySelector(".chapterArt"),
          { scale: 0.9, opacity: 0.2, yPercent: 9 },
          0,
        )
        .to(
          panel.querySelector(".chapterWords"),
          { yPercent: -12, opacity: 0.18 },
          0,
        );
      if (panel.classList.contains("clinic")) {
        arrive.from(
          photo,
          {
            scale: 2.7,
            transformOrigin: "50% 46%",
            rotation: -8,
            ease: "power1.inOut",
          },
          0,
        );
        hold.from(
          panel.querySelector(".pulse path"),
          { strokeDashoffset: 1, ease: "none" },
          0,
        );
      } else if (panel.classList.contains("spa")) {
        arrive.from(
          photo,
          {
            scale: 1.59,
            yPercent: 9,
            transformOrigin: "50% 35%",
            ease: "sine.inOut",
          },
          0,
        );
        travel(panel, "77%", "-58%").fromTo(
          all(panel, ".suds i"),
          { y: 170, scale: 0.15, opacity: 0 },
          {
            y: (i) => -115 - i * 12,
            x: (i) => (i % 2 ? 44 : -29),
            scale: 1.3,
            opacity: 1,
            stagger: 0.065,
            ease: "sine.inOut",
          },
          0,
        );
      } else if (panel.classList.contains("cafe")) {
        arrive.from(
          photo,
          {
            scale: 2.3,
            transformOrigin: "48% 88%",
            rotation: 5,
            ease: "power1.inOut",
          },
          0,
        );
        hold.from(
          all(panel, ".aroma path"),
          { strokeDashoffset: 1, opacity: 0.1, stagger: 0.13, y: 24 },
          0,
        );
      } else {
        arrive.from(
          photo,
          {
            scale: 1.98,
            xPercent: -15,
            rotation: -6,
            transformOrigin: "41% 62%",
            ease: "sine.inOut",
          },
          0,
        );
        hold.from(
          all(panel, ".night svg"),
          {
            scale: 0,
            rotation: -92,
            y: 55,
            stagger: 0.14,
            ease: "back.out(1.6)",
          },
          0,
        );
      }
      return;
    }
    const enter = travel(panel, "99%", "12%");
    enter.from(words, { y: 44, opacity: 0, stagger: 0.085 }, 0);
    if (panel.classList.contains("intro")) {
      enter.from(
        panel.querySelector(".sittingBeagle"),
        {
          scale: 1.45,
          transformOrigin: "50% 24%",
          xPercent: 5,
          duration: 1.3,
        },
        0,
      );
      travel(panel, "68%", "10%").from(panel.querySelector(".weeBreak"), {
        yPercent: 65,
        xPercent: -18,
        scale: 0.76,
        rotation: -17,
        ease: "back.out(1.3)",
      });
    }
    if (panel.classList.contains("firstNight")) {
      enter.from(
        panel.querySelector(".sleeping picture"),
        { rotation: 40, scale: 1.35, yPercent: 16, duration: 1.4 },
        0,
      );
      travel(panel, "74%", "0%").from(
        all(panel, ".sleeping i"),
        { opacity: 0, scale: 0.25, rotation: 35, y: 28, stagger: 0.35 },
        0,
      );
    }
    if (panel.classList.contains("match")) {
      enter
        .from(
          panel.querySelector(".dogStack"),
          {
            yPercent: 34,
            xPercent: 16,
            rotation: 19,
            scale: 0.7,
            duration: 1.34,
          },
          0,
        )
        .from(
          panel.querySelector(".matchHeart"),
          { scale: 0, rotation: -100, duration: 0.6 },
          0.63,
        );
    }
    if (panel.classList.contains("quickShop")) {
      const picks = all(panel, ".pick");
      if (picks.length)
        enter.from(
          picks,
          {
            y: 100,
            rotation: (i) => (i % 2 ? 8 : -8),
            scale: 0.86,
            stagger: 0.12,
          },
          0,
        );
      const badges = all(panel, ".cutout");
      if (badges.length)
        enter.from(badges, { rotation: -80, scale: 0.2, stagger: 0.08 }, 0.48);
    }
  });
}
