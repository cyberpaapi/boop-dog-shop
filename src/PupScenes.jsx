import React, { useState } from "react";
import {
  Check,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Minus,
  RotateCcw,
  MessageCircle,
  Heart,
  Bone,
  Bubbles,
  Star,
  PhoneCall,
  Cookie,
} from "lucide-react";
import { remember, saved } from "./common";

const portraits = {
  clinic: [0, "A collie leaning nose-first into the camera"],
  spa: [1, "A poodle with a towering bubble mohawk"],
  cafe: [2, "A corgi eyeing a biscuit on a cafe table"],
  boarding: [3, "A sleepy Labrador yawning in a blue sleep mask"],
  contact: [4, "A retriever holding a bright red telephone"],
  tracking: [5, "A beagle in reading glasses checking the mail"],
  move: [6, "An indie pup peeking out of a moving box"],
  friends: [7, "Two indie dogs leaning cheek to cheek"],
};
export function Snapshot({ scene, caption }) {
  const [i, alt] = portraits[scene];
  return (
    <figure className={"snapshot shot-" + scene}>
      <div
        className="photoSheet"
        role="img"
        aria-label={alt}
        style={{
          backgroundImage: "url(/" + (i < 4 ? "studio" : "friends") + ".webp)",
          backgroundPosition:
            (i % 2 ? "100%" : "0%") + " " + (i % 4 >= 2 ? "100%" : "0%"),
        }}
      />
      {caption && <figcaption key={caption}>{caption}</figcaption>}
    </figure>
  );
}

const thoughts = {
  clinic: [
    "Was that the treat jar?",
    "Yes, both ears work. Sometimes.",
    "I heard the word walk.",
  ],
  spa: [
    "Is this my good side?",
    "I asked for a little off the top.",
    "Please tell me it’s towel time.",
  ],
  cafe: [
    "A table for two. And a half.",
    "That biscuit looks unattended.",
    "I can hear crumbs falling.",
  ],
  boarding: [
    "Five more minutes.",
    "I brought my own snore.",
    "This pillow smells like home.",
  ],
  welfare: [
    "Got room for one more?",
    "I can help fold laundry. Almost.",
    "Do you do ear scratches?",
  ],
  contact: [
    "Hello? Is this the park?",
    "One moment. I’m on the other lead.",
    "May I put you on paw-se?",
  ],
};
export function Thought({ topic }) {
  const [i, set] = useState(-1);
  const lines = thoughts[topic];
  const Icon = {
    clinic: Bone,
    spa: Bubbles,
    cafe: Cookie,
    boarding: Star,
    welfare: Heart,
    contact: PhoneCall,
  }[topic];
  return (
    <>
      {i >= 0 && (
        <div className="thoughtPop" key={i} aria-hidden="true">
          {[0, 1, 2, 3, 4].map((n) => (
            <Icon key={n} style={{ "--step": n }} />
          ))}
        </div>
      )}
      <button
        type="button"
        className="thought"
        title="Show another dog thought"
        onClick={() => set((i + 1) % lines.length)}
      >
        <MessageCircle size={19} />
        <span key={i} aria-live="polite">
          {i < 0 ? "What’s on my mind?" : lines[i]}
        </span>
      </button>
    </>
  );
}
export const plans = {
  clinic: {
    title: "All ears.",
    link: "Make a question list",
    intro:
      "Pick the questions you want to bring to the front desk. We’ll put them together for you.",
    caption: "The treat jar has my full attention.",
    options: [
      ["What should I bring?", "Which records should I bring along?"],
      [
        "A quieter arrival",
        "Is there a quieter time or somewhere to wait outside?",
      ],
      [
        "Time and fees",
        "How long should we allow and what’s the consultation fee?",
      ],
      ["A second dog", "Can I arrange back-to-back visits for two dogs?"],
    ],
  },
  spa: {
    title: "Tell us about the fluff.",
    link: "Explore coat care",
    intro:
      "Choose the closest coat type to see what to ask your groomer. Add your dog’s preferences to the request afterwards.",
    caption: "Just a little off the top.",
    options: [
      [
        "Smooth",
        "Short coats still shed. Ask about a gentle brush and a towel finish if your dog dislikes the dryer.",
        "My dog has a smooth coat. Can we discuss brushing and drying options?",
      ],
      [
        "Curly",
        "Tell the groomer where curls catch around ears or legs. Bring a photo of the length you’d like to keep.",
        "My dog has curls. Can we agree on length and brushing before the groom?",
      ],
      [
        "Long",
        "Mention any tangles and whether your dog prefers short breaks. Ask how to keep the coat tidy between visits.",
        "My dog has a long coat. Can we talk through tangles and care between visits?",
      ],
      [
        "Double coat",
        "Share when the last big shed was. Ask how much time to set aside for a thorough brush and dry.",
        "My dog has a double coat. How long would a brush and dry take?",
      ],
    ],
  },
  cafe: {
    title: "Who’s coming?",
    link: "Plan your table",
    intro:
      "Count noses, then pick a spot. The cafe can check which tables suit your group.",
    caption: "I called dibs on the biscuit.",
    options: [
      [
        "Quiet corner",
        "Somewhere away from the door for a dog who prefers a little space.",
      ],
      [
        "Room to stretch",
        "Extra floor space beside the table for longer legs or more than one mat.",
      ],
      [
        "Birthday table",
        "Ask about group seating, cake rules and room for a photo.",
      ],
    ],
  },
  boarding: {
    title: "Pack the good blanket.",
    link: "Make a packing list",
    intro:
      "Tick things off as you pack. Check what the team accepts before bringing food, bedding or toys.",
    caption: "I travel light. Just six pillows.",
    options: [
      "Labelled meals and portions",
      "Lead and collar",
      "Care notes and emergency contact",
      "Familiar blanket or mat",
      "Records requested by the team",
      "Pick-up details and return time",
    ],
  },
  welfare: {
    title: "Where can you lend a paw?",
    link: "Explore ways to help",
    intro:
      "Choose the time you can offer. Here’s a starting point to discuss with Animal Police.",
    caption: "Two noses. One sunny spot.",
    options: [
      [
        "An hour",
        "Write a short profile from the carer’s notes, or help sort approved photos for an adoption post.",
        "I can help with photos or adoption profiles for an hour.",
        "Volunteer",
      ],
      [
        "Weekends",
        "Ask about a local adoption meet. You could welcome families, help set up or take photos with permission.",
        "I’d like to help at a weekend adoption meet.",
        "Volunteer",
      ],
      [
        "A temporary home",
        "Discuss dates, other pets, who covers supplies and whom to call if the arrangement needs to change.",
        "I’d like to discuss providing a temporary home.",
        "Foster",
      ],
    ],
  },
};
export function SelectRow({ items, current, onChange, label }) {
  return (
    <div className="pickRow" role="group" aria-label={label}>
      {items.map((name, i) => (
        <button
          type="button"
          key={name}
          aria-pressed={current === i}
          onClick={() => onChange(i)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
export function Checklist({ items, storage, onChange }) {
  const [done, set] = useState(() => (storage ? saved(storage, []) : []));
  function change(next) {
    set(next);
    if (storage) remember(storage, next);
    onChange?.(next);
  }
  return (
    <div className="tinyList">
      {items.map((item, i) => (
        <button
          type="button"
          key={item}
          aria-pressed={done.includes(i)}
          onClick={() =>
            change(
              done.includes(i) ? done.filter((j) => j !== i) : [...done, i],
            )
          }
        >
          <span>{done.includes(i) && <Check size={18} />}</span>
          {item}
        </button>
      ))}
      <div className="row">
        <strong aria-live="polite">
          {done.length} of {items.length}{" "}
          {done.length === items.length ? "· All done!" : ""}
        </strong>
        <button disabled={!done.length} onClick={() => change([])}>
          <RotateCcw size={15} />
          Reset
        </button>
      </div>
      {storage && <small>Saved in this browser.</small>}
    </div>
  );
}
function Counter({ label, n, min, set }) {
  return (
    <div className="headCount">
      <strong>{label}</strong>
      <button
        aria-label={"Fewer " + label}
        onClick={() => set(n - 1)}
        disabled={n <= min}
      >
        <Minus size={17} />
      </button>
      <b aria-live="polite">{n}</b>
      <button
        aria-label={"More " + label}
        onClick={() => set(n + 1)}
        disabled={n >= 99}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}
export function Planner({ topic, addNote }) {
  const [pick, set] = useState(0),
    [people, count] = useState(2),
    [dogs, bring] = useState(1),
    [questions, mark] = useState([]);
  const p = plans[topic],
    opts = p.options,
    choice = opts[pick];
  const cafe = topic === "cafe",
    clinic = topic === "clinic",
    stay = topic === "boarding";
  const note = cafe
    ? people +
      " " +
      (people === 1 ? "person" : "people") +
      ", " +
      dogs +
      " " +
      (dogs === 1 ? "dog" : "dogs") +
      ". Seating preference — " +
      choice[0] +
      "."
    : clinic
      ? questions.map((i) => opts[i][1]).join(" ")
      : stay
        ? "Please confirm what to pack and which records you’ll need."
        : choice[2];
  return (
    <section className={"scene planner plan-" + topic} id="planner">
      <Snapshot
        scene={topic === "welfare" ? "friends" : topic}
        caption={p.caption}
      />
      <div className="sceneText">
        <h2>{p.title}</h2>
        <p>{p.intro}</p>
        {cafe && (
          <div className="counters">
            <Counter label="people" n={people} set={count} min={1} />
            <Counter label="dogs" n={dogs} set={bring} min={0} />
          </div>
        )}
        {stay || clinic ? (
          <Checklist
            items={stay ? opts : opts.map((o) => o[0])}
            storage={stay ? "packing" : null}
            onChange={mark}
          />
        ) : (
          <>
            <SelectRow
              label={p.title}
              items={opts.map((o) => o[0])}
              current={pick}
              onChange={set}
            />
            <p key={pick} className="choiceCopy" aria-live="polite">
              {choice[1]}
            </p>
          </>
        )}
        <button
          className="primary"
          disabled={!note}
          onClick={() => addNote(note, choice[3], cafe ? people : null)}
        >
          {stay
            ? "Ask what to pack"
            : clinic
              ? "Add questions to request"
              : topic === "welfare"
                ? "Start a " + choice[3].toLowerCase() + " application"
                : "Use in my request"}{" "}
          <ArrowRight size={19} />
        </button>
      </div>
    </section>
  );
}

const stops = [
  ["adopt", "Adopt a dog", "Meet the pups", "biscuit"],
  ["clinic", "Clinic", "Plan a check-up", "clinic-mobile"],
  ["spa", "Spa", "Ask about a groom", "spa-mobile"],
  ["cafe", "Cafe", "Bring a friend", "cafe-mobile"],
  ["boarding", "Boarding", "Plan a sleepover", "boarding-mobile"],
  ["merchandise", "Merchandise", "Find gear", "tug"],
  [
    "how-it-works",
    "How adoption works",
    "Plan the first meeting",
    "chutney-card",
  ],
  ["contact", "Contact us", "Ask the team", "ladoo"],
];
const routes = {
  clinic: [2, 4, 7],
  spa: [3, 1, 5],
  cafe: [5, 2, 4],
  boarding: [1, 5, 3],
  adopt: [6, 3, 7],
  saved: [0, 6, 7],
  profile: [0, 6, 7],
  "how-it-works": [0, 1, 7],
  contact: [0, 1, 3],
  applications: [7, 0, 5],
  merchandise: [0, 3, 4],
};
export function NextStops({ topic }) {
  if (!routes[topic]) return null;
  return (
    <nav className="nextStops container" aria-label="More to explore">
      <h2>Where to next?</h2>
      <div>
        {routes[topic].map((i) => {
          const [path, label, desc, img] = stops[i];
          return (
            <a href={"/" + path} key={path}>
              <img src={"/" + img + ".webp"} alt="" loading="lazy" />
              <span>
                <strong>{label}</strong>
                {desc}
              </span>
              <ArrowUpRight size={22} />
            </a>
          );
        })}
      </div>
    </nav>
  );
}

const topics = [
  [
    "Adoption",
    "Tell us what a normal weekday looks like. If you’ve met a dog here, include their name.",
    "/adopt",
    "Meet the dogs",
  ],
  [
    "Puppy life",
    "Questions about the first few nights, meals or getting into a routine? Tell us your puppy’s age and what’s on your mind.",
    "/how-it-works",
    "See the homecoming list",
  ],
  [
    "Visits",
    "Mention the service, date and AD- reference if you’ve already submitted a request.",
    "/applications",
    "Track a visit",
  ],
  [
    "Orders",
    "Include your BP- reference and the item name. Keep your full address and payment details private.",
    "/merchandise?track=1",
    "Look up an order",
  ],
];
export const subjects = topics.map((t) => t[0]);
export function ContactDesk({ subject, onPick, onChange }) {
  const index = subjects.indexOf(subject);
  const [name, desc, path, label] = topics[index];
  return (
    <div className="contactDesk">
      <section className="container contactLayout">
        <div>
          <h1>Contact us</h1>
          <p>What can we help with?</p>
          <SelectRow
            items={subjects}
            current={index}
            onChange={(i) => {
              onChange(topics[i][0]);
            }}
            label="Contact topic"
          />
          <p className="choiceCopy" key={name} aria-live="polite">
            {desc}
          </p>
          <div className="actions">
            <button className="primary" onClick={() => onPick(name)}>
              Send a message <ArrowRight size={19} />
            </button>
            <a className="link" href={path}>
              {label}
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
        <div className="phoneDog">
          <Snapshot scene="contact" />
          <Thought topic="contact" />
        </div>
      </section>
    </div>
  );
}
