import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Dialog, Field, api } from "./common";
const blank = { id: "new", version: 0, status: "Hidden" };
const statuses = [
  "Received",
  "In review",
  "Meeting",
  "Approved",
  "Confirmed",
  "Closed",
];
function Choice({ name, label, choices, value }) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value}>
        {choices.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  );
}

function RecordEditor({ item, dogs, close, refresh }) {
  const [image, setImage] = useState(item.image),
    [error, report] = useState(""),
    [busy, wait] = useState(false);
  async function upload(file) {
    if (!file) return;
    wait(true);
    report("");
    try {
      setImage((await api("admin/upload", file)).image);
    } catch (e) {
      report(e.message);
    } finally {
      wait(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (dogs && !image) return report("Add a photo first.");
    wait(true);
    report("");
    try {
      if (dogs)
        await api("admin/dogs/" + item.id, {
          ...form,
          version: item.version,
          months: Number(form.months),
          image,
        });
      else
        await api("admin/applications/" + item.id, {
          status: form.status,
          previous: item.status,
        });
      close();
      refresh();
    } catch (err) {
      report(err.message);
      if (err.status === 409) refresh();
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog
      title={
        dogs
          ? item.id === "new"
            ? "Add dog"
            : "Edit dog"
          : item.kind === "Adopt"
            ? "Adopt " + item.subject
            : item.kind
      }
      close={() => !busy && close()}
    >
      <form className="stack" onSubmit={submit}>
        <fieldset disabled={busy} className="stack intakeForm">
          {dogs ? (
            <>
              <Field
                name="name"
                label="Dog’s name"
                defaultValue={item.name}
                maxLength={35}
              />
              <Field
                name="city"
                label="City"
                defaultValue={item.city}
                maxLength={50}
              />
              <Field
                name="breed"
                label="Breed or mix"
                defaultValue={item.breed}
                maxLength={65}
              />
              <Field
                name="months"
                label="Age in months"
                type="number"
                min="1"
                max="360"
                defaultValue={item.months}
              />
              <Choice
                name="sex"
                label="Sex"
                choices={["Female", "Male"]}
                value={item.sex}
              />
              <Choice
                name="size"
                label="Size"
                choices={["Small", "Medium", "Large"]}
                value={item.size}
              />
              <Choice
                name="energy"
                label="Energy"
                choices={["Low", "Moderate", "High"]}
                value={item.energy}
              />
              <label>
                Story
                <textarea
                  name="story"
                  required
                  maxLength={1000}
                  defaultValue={item.story}
                />
              </label>
              {image && (
                <img className="thumb" src={image} alt="Profile preview" />
              )}
              <label>
                Public photo (JPEG, PNG or WebP up to 4 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => upload(e.target.files[0])}
                />
              </label>
              <Choice
                name="status"
                label="Listing status"
                choices={["Available", "Hidden", "Adopted"]}
                value={item.status}
              />
              <small>Only available dogs appear on the site.</small>
            </>
          ) : (
            <>
              <small>
                {item.id} • {new Date(item.created).toLocaleString("en-IN")}
              </small>
              <strong>
                {item.name} • {item.city}
              </strong>
              <a
                href={
                  "mailto:" + encodeURIComponent(item.email).replace("%40", "@")
                }
              >
                {item.email}
              </a>
              <p>{item.message}</p>
              <Choice
                name="status"
                label="Request status"
                value={item.status}
                choices={statuses}
              />
              <small>
                Changes appear in request tracking. Contact the applicant
                separately.
                {item.dog
                  ? " Update the dog’s listing separately after placement."
                  : ""}
              </small>
            </>
          )}
          <button className="primary">
            {busy ? "Saving…" : dogs ? "Save dog" : "Update request"}
          </button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </form>
    </Dialog>
  );
}
export default function Intake({ data, tab, refresh }) {
  const [item, show] = useState(null),
    [query, set] = useState(""),
    [kind, filter] = useState("All"),
    [phase, changePhase] = useState("All");
  const dogs = tab === "Dogs";
  const records = dogs ? data.dogs : data.applications;
  const phases = new Set(["All", ...records.map((row) => row.status), phase]);
  const rows = records.filter(
    (r) =>
      (kind === "All" || r.kind === kind) &&
      (phase === "All" || r.status === phase) &&
      [r.name, r.id, r.subject, r.email, r.status, r.city, r.breed, r.kind]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="row filters">
        <input
          type="search"
          aria-label="Search"
          placeholder={
            dogs
              ? "Name, breed, city or status"
              : "Name, reference, email or status"
          }
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        {dogs ? (
          <button className="primary" onClick={() => show(blank)}>
            <Plus size={18} />
            Add dog
          </button>
        ) : (
          <select
            aria-label="Request type"
            value={kind}
            onChange={(e) => filter(e.target.value)}
          >
            {[
              "All",
              "Adopt",
              "Volunteer",
              "Contact",
              "Foster",
              "Clinic",
              "Spa",
              "Cafe",
              "Boarding",
            ].map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All requests" : s}
              </option>
            ))}
          </select>
        )}
      </div>
      <div
        className="pickRow staffStages"
        role="group"
        aria-label="Filter by status"
      >
        {[...phases].map((s) => (
          <button
            key={s}
            aria-pressed={s === phase}
            onClick={() => changePhase(s)}
          >
            {s}
          </button>
        ))}
      </div>
      {!rows.length && (
        <p className="notice">
          {query || kind !== "All" || phase !== "All"
            ? "No matches."
            : dogs
              ? "Add the first dog."
              : "New requests will appear here."}
        </p>
      )}
      {rows.map((r) => (
        <button key={r.id} className="record" onClick={() => show(r)}>
          {dogs ? (
            <>
              <span>
                <img src={r.image} alt="" />
                {r.name}
              </span>
              <span>{r.breed}</span>
              <span>{r.city}</span>
            </>
          ) : (
            <>
              <span>
                {r.id}
                <small>{new Date(r.created).toLocaleString("en-IN")}</small>
              </span>
              <span>{r.name}</span>
              <span>{r.kind === "Adopt" ? "Adopt " + r.subject : r.kind}</span>
            </>
          )}
          <span>{r.status}</span>
        </button>
      ))}
      {item && (
        <RecordEditor
          dogs={dogs}
          item={item}
          refresh={refresh}
          close={() => show(null)}
        />
      )}
    </>
  );
}
