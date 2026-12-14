import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Copy,
  Shuffle,
  PawPrint,
} from "lucide-react";
import { Snapshot, Checklist, SelectRow } from "./PupScenes";
import { money } from "./common";

const homeList = [
  "Agree who handles morning walks and meals",
  "Choose a quiet sleeping spot",
  "Check doors, gates and balcony access",
  "Arrange a lead, water bowl and ID tag",
  "Get the current food and routine in writing",
  "Save a local vet’s contact details",
];
export function Homecoming() {
  return (
    <section className="container">
      <div className="scene welcomeHome">
        <Snapshot scene="move" caption="Did someone say moving day?" />
        <div className="sceneText">
          <h2>Before the first paw lands.</h2>
          <p>
            Take a lap around the house together. Tick off what’s ready, then
            bring the gaps to your first meeting.
          </p>
          <Checklist items={homeList} storage="move-in" />
        </div>
      </div>
    </section>
  );
}

export function DogFinder({ matches, energy, change, clear }) {
  const [result, pick] = useState("");
  const dog = matches.find((d) => d.id === result);
  const labels = ["Any energy", "Low", "Moderate", "High"];
  function shuffle() {
    const others = matches.filter((d) => d.id !== result);
    pick((others[Math.floor(Math.random() * others.length)] || matches[0]).id);
  }
  return (
    <div className="finder">
      <div className="finderHead">
        <SelectRow
          label="Energy"
          items={labels}
          current={labels.indexOf(energy)}
          onChange={(i) => {
            pick("");
            change(labels[i]);
          }}
        />
        <button className="lucky" disabled={!matches.length} onClick={shuffle}>
          <Shuffle size={18} />
          {dog && matches.length > 1 ? "Another pup" : "Surprise me"}
        </button>
      </div>
      <div className="resultSummary">
        <span aria-live="polite">
          {matches.length} {matches.length === 1 ? "dog" : "dogs"} available
        </span>
        <button
          onClick={() => {
            pick("");
            clear();
          }}
        >
          Reset filters
        </button>
      </div>
      {dog && (
        <a className="luckyPick" href={"/adopt/" + dog.id} key={dog.id}>
          <img src={dog.image} alt="" />
          <div>
            <strong>Say hello to {dog.name}</strong>
            <p>{dog.story}</p>
          </div>
          <ArrowUpRight />
        </a>
      )}
    </div>
  );
}
export function Shortlist({ dogs }) {
  if (!dogs.length)
    return (
      <div className="scene emptyHearts">
        <Snapshot scene="friends" caption="We saved you a spot." />
        <div className="sceneText">
          <h2>Anyone catch your eye?</h2>
          <p>
            Tap a heart to save a dog here. Once you’ve picked a few, you can
            compare their size, age and energy side by side in this browser.
          </p>
          <a href="/adopt" className="primary">
            Meet the pups <ArrowRight size={19} />
          </a>
        </div>
      </div>
    );
  return (
    <section className="compareDogs">
      <h2>Compare your favourites</h2>
      <p>
        Saved on this browser. Open a name to read their story before you apply.
      </p>
      <div
        className="comparison"
        tabIndex={0}
        role="region"
        aria-label="Dog comparison"
      >
        <table>
          <thead>
            <tr>
              <th>Dog</th>
              <th>Age</th>
              <th>Size</th>
              <th>Energy</th>
              <th>City</th>
            </tr>
          </thead>
          <tbody>
            {dogs.map((d) => (
              <tr key={d.id}>
                <th scope="row">
                  <a href={"/adopt/" + d.id}>
                    {d.name}
                    <ArrowUpRight size={15} />
                  </a>
                </th>
                <td>
                  {d.months < 12
                    ? d.months + " mo"
                    : Math.floor(d.months / 12) +
                      " yr" +
                      (d.months % 12 ? " " + (d.months % 12) + " mo" : "")}
                </td>
                <td>{d.size}</td>
                <td>{d.energy}</td>
                <td>{d.city}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Meeting({ dog, others }) {
  const [pick, choose] = useState(0),
    [copy, set] = useState("");
  const energy = {
    Low: [
      "Slow mornings",
      "Where does " +
        dog.name +
        " like to watch the world go by? Ask about favourite short routes and places to rest.",
    ],
    Moderate: [
      "Walks and downtime",
      "Which walks does " +
        dog.name +
        " know by heart? Ask how much time goes into a usual outing and how they settle afterwards.",
    ],
    High: [
      "Room for zoomies",
      "Ask what gets " +
        dog.name +
        " excited and which games help them wind down. Where could those fit into your day?",
    ],
  }[dog.energy];
  const prompts = [
    energy,
    dog.months < 12
      ? [
          "Puppy days",
          "Ask how toilet breaks, naps and early training are going. Agree who can take over when you’re at work.",
        ]
      : dog.months >= 84
        ? [
            "Senior comforts",
            "Ask about daily routines, stairs, familiar bedding and any changes you should plan for at home.",
          ]
        : [
            "Home habits",
            "How does " +
              dog.name +
              " respond to visitors, the doorbell or a quiet afternoon alone? Ask for an example from the past week.",
          ],
    [
      "First hello",
      "Ask the carer where to meet and who should come. Find out what " +
        dog.name +
        " enjoys and how they show they’d like a little space.",
    ],
  ];
  const next =
    others[(others.findIndex((d) => d.id === dog.id) + 1) % others.length];
  return (
    <div className="meetNotes">
      <div>
        <h2>Ask about {dog.name}</h2>
        <p>Pick a conversation starter for your first meeting.</p>
        <SelectRow
          label="Meeting questions"
          items={prompts.map((t) => t[0])}
          current={pick}
          onChange={choose}
        />
        <p className="choiceCopy" key={pick} aria-live="polite">
          {prompts[pick][1]}
        </p>
        <button
          className="link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                location.origin + location.pathname,
              );
              set("Profile link copied");
            } catch {
              set("Copy the link from your address bar");
            }
          }}
        >
          <Copy size={17} />
          {copy || "Copy profile link"}
        </button>
      </div>
      {next && next.id !== dog.id && (
        <a className="nextPup" href={"/adopt/" + next.id}>
          <img src={next.image} alt="" />
          <strong>
            Meet {next.name}
            <ArrowUpRight size={21} />
          </strong>
        </a>
      )}
    </div>
  );
}
export function StatusHelp({ row }) {
  const help = [
    [
      "Received",
      "Your request is saved. Keep your reference handy while it waits for review.",
    ],
    [
      "In review",
      "The team is looking over the details. If something changes, send the new information through Contact us with your reference.",
    ],
    [
      "Meeting",
      "A conversation or introduction is the next step. Agree on the time and place with the team before travelling.",
    ],
    [
      "Approved",
      "The application has passed review. Ask the team about arrangements and next steps.",
    ],
    [
      "Confirmed",
      "Staff have marked this request as confirmed. Check the details with the team. Demo requests do not reserve a real slot.",
    ],
    [
      "Closed",
      "The team has finished handling this request. For a follow-up, include its reference when you contact us.",
    ],
  ];
  if (row) return <p>{help.find(([status]) => row.status === status)?.[1]}</p>;
  return (
    <section className="container questions statusHelp">
      <h2>What’s happening backstage?</h2>
      <div>
        <p>
          Here’s what each update means. The steps depend on the type of
          request.
        </p>
        {help.map(([label, text]) => (
          <details key={label}>
            <summary>
              {label}
              <span>+</span>
            </summary>
            <p>{text}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function Kits({ list, full, add, details }) {
  const [index, choose] = useState(0);
  const kits = [
    [
      "First walk",
      "For a stroll around the block, with a bag for the inevitable stop.",
      "walk",
      ["collar", "leash", "bags"],
    ],
    [
      "Play break",
      "For anyone who’s lost a sock to the resident tug champion.",
      "sock",
      ["fetch", "tug"],
    ],
    [
      "Dinner & a nap",
      "For the stretch between the last lick and the first snore.",
      "nap",
      ["bowl", "blanket"],
    ],
  ]
    .map(([name, desc, photo, ids]) => ({
      name,
      desc,
      photo,
      items: ids
        .map((id) => list.find((p) => p.id === id && p.stock > 0))
        .filter(Boolean),
    }))
    .filter((k) => k.items.length >= 2);
  if (!kits.length) return null;
  const i = Math.min(index, kits.length - 1),
    kit = kits[i],
    blocked = kit.items.some(full);
  return (
    <section className="container kitWrap">
      <div className="scene kitScene">
        <figure className="snapshot" key={kit.photo}>
          <img
            alt=""
            src={"/" + kit.photo + ".webp"}
            width="621"
            height="621"
            loading="lazy"
          />
          <figcaption>{kit.name}</figcaption>
        </figure>
        <div className="sceneText">
          <h2>Pack a little kit.</h2>
          <p>
            Pick an outing. Tap an item for sizes and details, or add one of
            each to your bag.
          </p>
          <SelectRow
            items={kits.map((k) => k.name)}
            label="Choose a kit"
            current={i}
            onChange={choose}
          />
          <p className="choiceCopy" key={kit.name}>
            {kit.desc}
          </p>
          <div className="kitItems">
            {kit.items.map((p) => (
              <button key={p.id} onClick={() => details(p)}>
                <img src={p.image} alt="" loading="lazy" />
                <strong>{p.name}</strong>
                {money(p.price)} <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={blocked}
            onClick={() => add(kit.items)}
          >
            Add kit · {money(kit.items.reduce((sum, p) => sum + p.price, 0))}{" "}
            <ArrowRight size={18} />
          </button>
          {blocked && (
            <small>One item has reached its limit in your bag.</small>
          )}
        </div>
      </div>
    </section>
  );
}
export function PupVoice({ dog }) {
  const [open, toggle] = useState(false);
  return (
    <button
      className="pupVoice"
      aria-expanded={open}
      onClick={() => toggle(!open)}
    >
      <span>
        <PawPrint size={17} fill="currentColor" />
        {open ? "Hide story" : "My story"}
      </span>
      {open && <span>{dog.story}</span>}
    </button>
  );
}
