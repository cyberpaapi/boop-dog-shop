import { Snapshot, subjects } from "./PupScenes";
import { DogFinder, Meeting, Shortlist, StatusHelp, PupVoice } from "./DogLife";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  MapPin,
  ChevronLeft,
  Check,
  Copy,
} from "lucide-react";
import { api, Dialog, Field, remember, saved } from "./common";

export function age(months) {
  const years = Math.floor(months / 12);
  return years
    ? years + " year" + (years === 1 ? "" : "s")
    : months + " month" + (months === 1 ? "" : "s");
}
export function jumpToRequest() {
  const panel = document.getElementById("request");
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
    block: "start",
  });
}
export function Interest({
  draft,
  subject,
  onSubject,
  inline = false,
  heading,
  shop = false,
  dog,
  kind = "Adopt",
  choices,
  loading,
  close,
}) {
  const [result, set] = useState(null),
    [busy, wait] = useState(false),
    [error, report] = useState(""),
    [copied, copy] = useState(false);
  const request = useRef(crypto.randomUUID());
  const form = useRef();
  const [filled, feedback] = useState("");
  const previous = useRef("");
  useEffect(() => {
    const field = form.current?.elements.message;
    if (previous.current && field?.value.startsWith(previous.current)) {
      field.value = field.value.slice(previous.current.length).trim();
      previous.current = "";
      feedback("");
    }
    if (result && result.kind !== kind) {
      set(null);
      request.current = crypto.randomUUID();
      report("");
      copy(false);
    }
  }, [kind]);
  useEffect(() => {
    if (!draft || busy) return;
    if (result) {
      set(null);
      request.current = crypto.randomUUID();
      report("");
      copy(false);
    }
    const frame = requestAnimationFrame(() => {
      const f = form.current;
      if (!f) return;
      const field = f.elements.message;
      const old = field.value.trim();
      const base =
        previous.current && old.startsWith(previous.current)
          ? old.slice(previous.current.length).trim()
          : old;
      const combined = [draft.note, base].filter(Boolean).join("\n");
      if (combined.length > field.maxLength) {
        feedback(
          "Your message is too long to add this. Shorten it and try again.",
        );
      } else {
        field.value = combined;
        previous.current = draft.note;
        if (draft.people) f.elements.extra.value = draft.people;
        feedback("Details added. You can edit your message below.");
      }
      jumpToRequest();
    });
    return () => cancelAnimationFrame(frame);
  }, [draft]);

  useEffect(() => {
    if (inline && result) jumpToRequest();
  }, [inline, result]);
  const service = ["Clinic", "Spa", "Cafe", "Boarding"].includes(kind);
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const contact = kind === "Contact";
  const title = contact
    ? "Contact us"
    : choices
      ? "Apply to adopt"
      : dog
        ? "Adopt " + dog.name
        : service
          ? kind + " enquiry"
          : kind;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (subject) data.message = subject + " • " + data.message;
    if (shop) data.message = "Merchandise • " + data.message;
    if (data.extra)
      data.message =
        (kind === "Cafe" ? "People" : "Dog") +
        " • " +
        data.extra +
        " • " +
        data.message;
    if (data.detail) data.message = data.detail + " • " + data.message;
    wait(true);
    report("");
    try {
      const row = await api("applications", {
        ...data,
        kind,
        dog: dog?.id || data.dog,
        consent: !!data.consent,
        request: request.current,
      });
      set(row);
      remember("application", row.id);
    } catch (err) {
      report(err.message);
    } finally {
      wait(false);
    }
  }
  const content = (
    <>
      {result ? (
        <div className="stack">
          <p>
            Keep this reference and the email you used to track your request.
          </p>
          <strong className="notice">{result.id}</strong>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(result.id);
                copy(true);
              } catch {
                report("Select and copy the reference above.");
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy reference"}
          </button>
          <p>
            {contact
              ? "Demo message saved for review in the staff panel. No email was sent."
              : service
                ? "This is a demo. No booking has been made."
                : "This is a demo. No placement has been made."}
          </p>
          <a className="primary" href="/applications">
            Track request
          </a>
        </div>
      ) : (
        <form ref={form} className="stack" onSubmit={submit}>
          {subject && (
            <label className="longField">
              About {subject.toLowerCase()}
              <select
                aria-label="Message topic"
                value={subject}
                onChange={(e) => onSubject(e.target.value)}
              >
                {subjects.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          )}
          {filled && (
            <strong className="longField" role="status">
              {filled}
            </strong>
          )}
          <p className="notice">
            Demo form. Use sample details only.{" "}
            {service
              ? "This is a request for availability."
              : "The team reviews each request."}
          </p>
          {choices && (
            <label>
              Which dog would you like to meet?
              <select name="dog" required defaultValue="">
                <option value="" disabled>
                  {loading
                    ? "Loading dogs…"
                    : choices.length
                      ? "Choose a dog"
                      : "No dogs available"}
                </option>
                {choices.map((d) => (
                  <option value={d.id} key={d.id}>
                    {d.name} · {d.city} · {age(d.months)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {choices && !inline && (
            <a href="/adopt" className="link">
              Browse dog profiles <ArrowUpRight size={18} />
            </a>
          )}
          <Field
            label="Your name"
            name="name"
            maxLength={80}
            autoComplete="name"
          />
          <Field
            label="Email"
            name="email"
            type="email"
            maxLength={180}
            autoComplete="email"
          />
          <Field
            label="City"
            name="city"
            maxLength={50}
            autoComplete="address-level2"
          />
          {service && (
            <Field
              label={kind === "Boarding" ? "Check-in date" : "Preferred date"}
              type="date"
              name="date"
              min={today}
            />
          )}
          {kind === "Boarding" && (
            <Field
              label="Check-out date"
              type="date"
              name="until"
              min={today}
            />
          )}
          {service && kind !== "Boarding" && (
            <label>
              {kind === "Cafe"
                ? "Preferred time"
                : kind === "Spa"
                  ? "Grooming interest"
                  : "Visit type"}
              <select name="detail" defaultValue="">
                <option value="">Flexible</option>
                {{
                  Cafe: ["Morning", "Afternoon", "Evening"],
                  Spa: [
                    "Bath and brush",
                    "Coat trim",
                    "Nail care",
                    "First groom",
                  ],
                  Clinic: ["First visit", "Routine check-up", "Follow-up"],
                }[kind].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          )}
          {service &&
            (kind === "Cafe" ? (
              <Field
                label="People (optional)"
                type="number"
                min="1"
                max="99"
                name="extra"
                required={false}
              />
            ) : (
              <Field
                label="Dog’s name (optional)"
                maxLength={35}
                name="extra"
                required={false}
              />
            ))}
          <label className="longField">
            {shop
              ? "Which item or order can we help with?"
              : dog
                ? "What would a day with " + dog.name + " look like?"
                : {
                    Adopt: "Tell us about your home and daily routine",
                    Contact: "How can we help?",
                    Cafe: "Tell us about your group, dogs and seating needs",
                    Clinic:
                      "Preferred time and access needs. Leave medical details out.",
                    Spa: "Dog’s size, coat and grooming needs",
                    Boarding: "Tell us about your dog’s daily routine",
                    Volunteer: "What can you help with and when?",
                    Foster: "Tell us about your home and availability",
                  }[kind]}
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={service || shop || subject ? 1100 : 1200}
              placeholder="At least 10 characters"
            />
          </label>
          <label className="check">
            <input type="checkbox" name="consent" required />I agree to have
            this request saved for staff review.
          </label>
          <button className="primary" disabled={busy}>
            {busy
              ? "Saving…"
              : service
                ? "Request availability"
                : contact
                  ? "Send message"
                  : "Submit application"}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
  const label = result ? "Request saved" : heading || title;
  return inline ? (
    <div
      id="request"
      className="requestPanel"
      tabIndex={-1}
      aria-labelledby="requestTitle"
    >
      <h2 id="requestTitle" aria-live="polite">
        {label}
      </h2>
      {content}
      {result && (
        <button
          className="link"
          onClick={() => {
            feedback("");
            previous.current = "";
            request.current = crypto.randomUUID();
            set(null);
            report("");
            copy(false);
          }}
        >
          Start another request <ArrowRight size={18} />
        </button>
      )}
    </div>
  ) : (
    <Dialog title={label} close={() => !busy && close()}>
      {content}
    </Dialog>
  );
}

export function Tracking() {
  const [row, set] = useState(null),
    [error, report] = useState(""),
    [busy, wait] = useState(false);
  async function track(e) {
    e.preventDefault();
    wait(true);
    report("");
    set(null);
    try {
      set(
        await api(
          "applications/track",
          Object.fromEntries(new FormData(e.currentTarget)),
        ),
      );
    } catch (err) {
      report(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <section className="tracking">
        <div className="container trackLayout">
          <div className="trackPage">
            <div className="stack">
              <h1>Track a request</h1>
              <p>
                For adoption, Animal Police and dog services. For merchandise,{" "}
                <a href="/merchandise?track=1">look up an order</a>.
              </p>
              <p>
                Use the AD- reference shown after submission and the same email
                address. Your last reference on this device will appear below.
                You can replace it to check a different request.
              </p>
              <form className="stack" onSubmit={track}>
                <Field
                  label="Reference number"
                  name="id"
                  defaultValue={saved("application", "")}
                  maxLength={25}
                />
                <Field label="Email" name="email" type="email" />
                <button className="primary" disabled={busy}>
                  Check status
                </button>
              </form>
              {error && <p role="alert">{error}</p>}
              {row && (
                <div className="notice" role="status">
                  <strong>
                    {row.kind === "Adopt"
                      ? "Adoption of " + row.subject
                      : row.kind}{" "}
                    • {row.status}
                  </strong>
                  <p>Updated {new Date(row.updated).toLocaleString("en-IN")}</p>
                  <StatusHelp row={row} />
                </div>
              )}
            </div>
          </div>
          <Snapshot
            scene="tracking"
            caption={row ? "Found it!" : "On mail duty."}
          />
        </div>
      </section>
      <StatusHelp />
    </>
  );
}

export function useDogs() {
  const [dogs, set] = useState([]),
    [loading, load] = useState(true),
    [error, report] = useState("");
  async function refresh() {
    load(true);
    report("");
    try {
      set(await api("dogs"));
    } catch (e) {
      report(e.message);
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  const [hearts, update] = useState(() => saved("dogs", []));
  function toggle(id) {
    const next = hearts.includes(id)
      ? hearts.filter((d) => d !== id)
      : [...hearts, id];
    update(next);
    remember("dogs", next);
  }
  return { dogs, hearts, toggle, refresh, loading, error };
}
function Like({ id, state }) {
  const liked = state.hearts.includes(id);
  return (
    <button
      className="icon likeDog"
      aria-pressed={liked}
      aria-label={liked ? "Remove saved dog" : "Save dog"}
      onClick={() => state.toggle(id)}
    >
      <Heart fill={liked ? "currentColor" : "none"} size={22} />
    </button>
  );
}
export function Dogs({ state, home = false, onlySaved = false }) {
  const [query, set] = useState(""),
    [size, pick] = useState("Any size"),
    [stage, choose] = useState("Any age"),
    [energy, change] = useState("Any energy");
  function clear() {
    set("");
    pick("Any size");
    choose("Any age");
    change("Any energy");
  }
  const { dogs, hearts, loading, error } = state;
  const matches = dogs.filter(
    (d) =>
      (!onlySaved || hearts.includes(d.id)) &&
      (energy === "Any energy" || energy === d.energy) &&
      (size === "Any size" || d.size === size) &&
      (stage === "Any age" ||
        stage ===
          (d.months < 12 ? "Puppy" : d.months < 84 ? "Adult" : "Senior")) &&
      [d.name, d.city, d.breed]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const H = home ? "h2" : "h1";
  return (
    <section className="container directory" id="dogs">
      <div className="row">
        <H>
          {onlySaved ? "Saved dogs" : home ? "Meet the pups" : "Adopt a dog"}
        </H>
        {home && (
          <a href="/adopt" className="link">
            View all dogs <ArrowUpRight size={20} />
          </a>
        )}
      </div>
      <p className="demo">
        Demo profiles for exploring adoption. These dogs aren’t listed for real
        placements.
      </p>
      {!home && !onlySaved && (
        <div className="dogFilters">
          <input
            type="search"
            placeholder="Search by name, city or breed"
            aria-label="Search dogs"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <select
            aria-label="Size"
            value={size}
            onChange={(e) => pick(e.target.value)}
          >
            {["Any size", "Small", "Medium", "Large"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Age"
            value={stage}
            onChange={(e) => choose(e.target.value)}
          >
            {["Any age", "Puppy", "Adult", "Senior"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      {!home && !onlySaved && !loading && !error && (
        <DogFinder
          matches={matches}
          energy={energy}
          change={change}
          clear={clear}
        />
      )}
      {loading ? (
        <p>Finding the pack…</p>
      ) : error ? (
        <p role="alert">
          {error} <button onClick={state.refresh}>Retry</button>
        </p>
      ) : !matches.length ? (
        onlySaved ? (
          <Shortlist dogs={matches} />
        ) : (
          <div className="stack">
            <p>No matching dogs right now.</p>
            <button onClick={clear}>Clear filters</button>
          </div>
        )
      ) : (
        <>
          <div className="doggrid">
            {matches.slice(0, home ? 4 : undefined).map((d) => (
              <article key={d.id} className="pup">
                <a href={"/adopt/" + d.id}>
                  <div className="mug">
                    <img
                      width="620"
                      height="620"
                      src={d.image}
                      alt={d.name + ", " + d.breed}
                    />
                  </div>
                  <div className="row">
                    <h3>{d.name}</h3>
                    <ArrowUpRight />
                  </div>
                  <span>
                    {age(d.months)} • {d.sex}
                  </span>
                  <small>
                    <MapPin size={15} />
                    {d.city}
                  </small>
                </a>
                <Like id={d.id} state={state} />
                <PupVoice dog={d} />
              </article>
            ))}
          </div>
          {onlySaved && <Shortlist dogs={matches} />}
        </>
      )}
    </section>
  );
}
export function Profile({ id, state }) {
  const dog = state.dogs.find((d) => d.id === id);
  useEffect(() => {
    if (dog) document.title = dog.name + " | Ohh My Dog India";
  }, [dog]);
  return (
    <section className="container profile">
      <a className="link" href="/adopt">
        <ChevronLeft size={18} />
        All dogs
      </a>
      {state.loading ? (
        <p>Loading…</p>
      ) : !dog ? (
        <p>{state.error || "This profile isn’t available."}</p>
      ) : (
        <>
          <div className="duo">
            <div className="profilePhoto">
              <img src={dog.image} alt={dog.name} />
              <Like state={state} id={id} />
            </div>
            <div className="stack">
              <h1>{dog.name}</h1>
              <strong>
                {dog.breed} • {dog.city}
              </strong>
              <p>{dog.story}</p>
              <dl>
                {[
                  ["Age", age(dog.months)],
                  ["Sex", dog.sex],
                  ["Size", dog.size],
                  ["Energy", dog.energy],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <button className="primary" onClick={jumpToRequest}>
                Apply to adopt <ArrowRight />
              </button>
              <p className="demo">
                Demo profile. No real adoption will take place.
              </p>
              <a href="/how-it-works" className="link">
                How adoption works <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <Meeting dog={dog} others={state.dogs} />
        </>
      )}
    </section>
  );
}
