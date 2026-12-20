import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  CalendarDays,
  ArrowLeft,
  Share2,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  Scale,
  Video,
  House,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useSite } from "./state";
import { localDate, startTime, hours, price } from "./catalog";
import { Modal, useTask } from "./Forms";
import { Photo, Save, Specs, Empty } from "./Browse";
import { api } from "./utils/api";

function active(v) {
  return (
    ["Requested", "Confirmed", "Practice"].includes(v.status) &&
    Date.parse(v.start) > Date.now()
  );
}
function dayLabel(d) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
    weekday: "short",
  });
}
function calendar(t, h) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(".000", "");
  const name = h.title.replace(/[\r\n,;\\]/g, " ");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Homyz//Home Tours//EN",
    "BEGIN:VEVENT",
    "UID:" + t.id + "@homyz",
    "DTSTAMP:" + stamp(new Date()),
    "DTSTART:" + stamp(new Date(t.start)),
    "DTEND:" + stamp(new Date(Date.parse(t.start) + 1800000)),
    "SUMMARY:" + (h.sample ? "Practice " : "") + t.mode + " tour - " + name,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const url = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "homyz-tour.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function TourForm({ home: h, existing, close }) {
  const { refresh, saveDemo, flash } = useSite(),
    go = useNavigate(),
    task = useTask();
  const [date, setDate] = useState(existing?.date || localDate(h.zone, 1)),
    [time, setTime] = useState(existing?.time || ""),
    [mode, setMode] = useState(existing?.mode || "In person"),
    [busy, setBusy] = useState(h.sample ? [] : null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!h.sample)
      api("tours/busy/" + h.id)
        .then(setBusy)
        .catch(() => fail(true));
  }, [h.id]);
  function submit(e) {
    e.preventDefault();
    const note = new FormData(e.currentTarget).get("note") || "";
    task.run(async () => {
      if (
        !date ||
        !hours.includes(time) ||
        startTime(h.zone, date, time) <= new Date()
      )
        throw Error("Choose a future date and time.");
      const data = { homeId: h.id, mode, date, time, note };
      if (h.sample)
        saveDemo({
          ...data,
          id: existing?.id || crypto.randomUUID(),
          start: startTime(h.zone, date, time).toISOString(),
          status: "Practice",
          home: h,
        });
      else {
        if (existing)
          await api("tours/" + existing.id, "PATCH", {
            ...data,
            revision: existing.revision,
            status: "Requested",
          });
        else await api("tours", "POST", data);
        await refresh();
      }
      close();
      go("/bookings");
      flash(
        h.sample
          ? "Practice tour saved on this device."
          : "Request sent. Check My tours for the owner’s reply.",
      );
    });
  }
  return (
    <form className="stack" onSubmit={submit}>
      <h2 id="dialogtitle">{existing ? "Reschedule tour" : "Choose a tour"}</h2>
      <strong>
        {h.title} · {h.city}
      </strong>
      {h.sample && (
        <p className="notice">
          Practice only. This sample tour stays on this device and no agent is
          contacted.
        </p>
      )}
      <div className="tabs">
        {["In person", "Video"].map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
          >
            {m === "Video" ? <Video /> : <House />}
            {m}
          </button>
        ))}
      </div>
      <label>
        Tour date · {h.zone}
        <input
          type="date"
          value={date}
          min={localDate(h.zone)}
          max={localDate(h.zone, 90)}
          required
          onChange={(e) => {
            setDate(e.target.value);
            setTime("");
          }}
        />
      </label>
      <div className="links slots">
        {hours.map((hr) => (
          <button
            type="button"
            className="outline"
            aria-pressed={time === hr}
            disabled={
              !busy ||
              !date ||
              startTime(h.zone, date, hr) <= new Date() ||
              busy.some(
                (t) =>
                  t.date === date &&
                  t.time === hr &&
                  !(existing?.time === hr && existing?.date === date),
              )
            }
            key={hr}
            onClick={() => setTime(hr)}
          >
            {hr}
          </button>
        ))}
      </div>
      {date && time && (
        <small>
          Your local time ·{" "}
          {startTime(h.zone, date, time).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </small>
      )}
      {!h.sample && (
        <label>
          Note to owner (optional)
          <textarea
            name="note"
            maxLength={500}
            defaultValue={existing?.note}
            placeholder="Ask about access or how to join the video tour."
          />
        </label>
      )}
      {failed && (
        <p role="alert">
          Could not load availability. Reopen the request to retry.
        </p>
      )}
      {task.error}
      <button className="btn" disabled={!busy || !date || !time || task.busy}>
        {h.sample
          ? "Save practice tour"
          : existing
            ? "Send new request"
            : "Request tour"}
      </button>
    </form>
  );
}
export function Property() {
  const { id } = useParams(),
    { all, status, localTours, tours, user, setDialog, flash, pick, compare } =
      useSite();
  const [pic, set] = useState(0),
    [modal, show] = useState(false);
  const h = all.find((x) => x.id === id);
  if (!h)
    return (
      <Empty
        text={
          status === "loading"
            ? "Looking up this property…"
            : "This listing is currently unavailable."
        }
      />
    );
  const existing = [...tours, ...localTours].find(
    (v) => v.homeId === id && active(v),
  );
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      flash("Listing link copied.");
    } catch {
      window.prompt("Copy this link", location.href);
    }
  }
  return (
    <section className="wrap page">
      <div className="subrow">
        <Link to="/properties">
          <ArrowLeft />
          All homes
        </Link>
        <div className="links">
          <button onClick={share}>
            <Share2 /> Share
          </button>
          <button onClick={() => pick(id)} aria-pressed={compare.includes(id)}>
            <Scale />
            {compare.includes(id) ? "Added" : "Compare"}
          </button>
          <Save h={h} />
        </div>
      </div>
      <div className="detail">
        <div>
          <div className="gallery">
            <Photo alt={h.title + " photo " + (pic + 1)} src={h.images[pic]} />
            {h.images.length > 1 && (
              <>
                <button
                  aria-label="Previous photo"
                  onClick={() =>
                    set((pic - 1 + h.images.length) % h.images.length)
                  }
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Next photo"
                  onClick={() => set((pic + 1) % h.images.length)}
                >
                  <ChevronRight />
                </button>
                <span>
                  {pic + 1} / {h.images.length}
                </span>
              </>
            )}
          </div>
          <div className="thumbs">
            {h.images.map((src, i) => (
              <button
                aria-label={"View photo " + (i + 1)}
                aria-pressed={pic === i}
                key={i}
                onClick={() => set(i)}
              >
                <Photo alt="" src={src} />
              </button>
            ))}
          </div>
        </div>
        <aside className="stack">
          <div className="kicker">
            {h.kind} · {h.deal === "buy" ? "For sale" : "For rent"}
            {h.sample ? " · Sample" : ""}
          </div>
          <h1>{h.title}</h1>
          <p>
            {h.address}, {h.city}, {h.country}
          </p>
          <h2>{price(h)}</h2>
          <Specs h={h} />
          {h.mine ? (
            <Link className="btn" to="/manage">
              Manage listing
            </Link>
          ) : existing ? (
            <Link className="btn" to="/bookings">
              Manage tour
            </Link>
          ) : (
            <button
              className="btn"
              onClick={() => {
                if (!user && !h.sample) setDialog({ type: "auth" });
                else show(true);
              }}
            >
              <CalendarDays />
              {h.sample
                ? "Try a sample tour"
                : user
                  ? "Request a tour"
                  : "Sign in to request a tour"}
            </button>
          )}
          {compare.includes(id) && (
            <Link className="link" to="/compare">
              View comparison
            </Link>
          )}
          <small>
            {h.sample
              ? "Illustrative home. Practice tours are stored in this browser."
              : "In person or video. Tours require the owner’s approval."}
          </small>
        </aside>
      </div>
      <div className="prose">
        <h2>About this home</h2>
        <p>{h.description}</p>
        <p>
          {h.parking} parking space{h.parking === 1 ? "" : "s"} · Prices in USD
        </p>
        <a
          className="link"
          href={
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent([h.address, h.city, h.country].join(", "))
          }
          target="_blank"
          rel="noreferrer"
        >
          <MapPin />
          Explore the area
        </a>
      </div>
      {modal && (
        <Modal close={() => show(false)}>
          <TourForm home={h} close={() => show(false)} />
        </Modal>
      )}
    </section>
  );
}
function Visit({ t }) {
  const { saveDemo, refresh, flash } = useSite(),
    [action, open] = useState(""),
    [answer, set] = useState(""),
    task = useTask();
  const h = t.home,
    upcoming = active(t);
  if (!h) return null;
  function decide(status) {
    task.run(async () => {
      if (h.sample) saveDemo({ ...t, status });
      else {
        await api("tours/" + t.id, "PATCH", {
          status,
          response: answer,
          revision: t.revision,
        });
        await refresh();
      }
      open("");
      flash("Tour " + status.toLowerCase() + ".");
    });
  }
  return (
    <article className="record">
      <Photo src={h.images[0]} alt="" />
      <div className="stack">
        <strong>
          {dayLabel(t.date)} · {t.time} ({h.zone}) · {t.mode}
        </strong>
        <Link className="cardtitle" to={"/properties/" + h.id}>
          {h.title}
        </Link>
        <span>
          {h.city} · {t.status}
          {Date.parse(t.start) <= Date.now() ? " · Past" : ""}
          {h.sample ? " · No real appointment" : ""}
        </span>
        {t.note && <p>Visitor note · {t.note}</p>}
        {t.response && <p>Owner reply · {t.response}</p>}
        {upcoming && t.hosting && t.status === "Requested" && (
          <label>
            Reply to visitor
            <textarea
              maxLength={500}
              value={answer}
              onChange={(e) => set(e.target.value)}
              placeholder="Add meeting details or a video link. Only this visitor sees your reply."
            />
          </label>
        )}
        {upcoming && (
          <div className="links">
            {t.hosting && t.status === "Requested" ? (
              <>
                <button
                  className="btn"
                  disabled={task.busy}
                  onClick={() => decide("Confirmed")}
                >
                  Confirm tour
                </button>
                <button
                  className="outline"
                  onClick={() => decide("Declined")}
                  disabled={task.busy}
                >
                  Decline
                </button>
              </>
            ) : (
              <>
                {t.status !== "Requested" && (
                  <button className="outline" onClick={() => calendar(t, h)}>
                    <CalendarPlus />
                    Calendar
                  </button>
                )}
                {!t.hosting && h.active && (
                  <button className="outline" onClick={() => open("edit")}>
                    Reschedule
                  </button>
                )}
                <button className="link" onClick={() => open("cancel")}>
                  Cancel tour
                </button>
              </>
            )}
          </div>
        )}
        {action === "cancel" && (
          <div className="links">
            Cancel this tour?
            <button
              className="outline"
              disabled={task.busy}
              onClick={() => decide("Cancelled")}
            >
              Yes, cancel
            </button>
            <button onClick={() => open("")}>Keep tour</button>
          </div>
        )}
        {task.error}
      </div>
      {action === "edit" && (
        <Modal close={() => open("")}>
          <TourForm home={h} existing={t} close={() => open("")} />
        </Modal>
      )}
    </article>
  );
}
export function Bookings() {
  const { tours, localTours, refresh, user } = useSite();
  const rows = [...tours.filter((x) => !x.hosting), ...localTours].sort(
    (a, b) =>
      Number(active(b)) - Number(active(a)) ||
      Date.parse(a.start) - Date.parse(b.start),
  );
  return (
    <section className="wrap page narrow">
      <div className="title-row">
        <h1>My tours</h1>
        {user && (
          <button className="outline" onClick={refresh}>
            <RefreshCw />
            Refresh
          </button>
        )}
      </div>
      {rows.length ? (
        rows.map((t) => <Visit key={t.id} t={t} />)
      ) : (
        <Empty text="Your upcoming tours will appear here." />
      )}
    </section>
  );
}
export function Owner() {
  const { user, owned, refresh, tours, members, status } = useSite(),
    task = useTask();
  const incoming = tours.filter((t) => t.hosting);
  if (!user)
    return (
      <Empty
        text={
          status === "loading" ? "Loading…" : "Sign in to manage your listings."
        }
      >
        <button className="btn" onClick={() => members("/manage")}>
          Sign in
        </button>
      </Empty>
    );
  return (
    <section className="wrap page narrow">
      <div className="title-row">
        <h1>My listings</h1>
        <button className="btn" onClick={() => members("/list")}>
          <Plus />
          New listing
        </button>
      </div>
      {task.error}
      {owned.length === 0 && <p>No published homes yet.</p>}
      {owned.map((h) => (
        <article className="record" key={h.id}>
          <Photo src={h.images[0]} alt="" />
          <div className="stack">
            <Link className="cardtitle" to={"/properties/" + h.id}>
              {h.title}
            </Link>
            <p>
              {price(h)} · {h.active ? "Published" : "Paused"}
            </p>
            <div className="links">
              <Link className="outline" to={"/list/" + h.id}>
                Edit
              </Link>
              <button
                disabled={task.busy}
                onClick={() =>
                  task.run(async () => {
                    await api("residency/" + h.id, "PATCH", {
                      active: !h.active,
                    });
                    await refresh();
                  })
                }
              >
                {h.active ? "Pause listing" : "Republish"}
              </button>
            </div>
          </div>
        </article>
      ))}
      <div className="title-row">
        <h2>Tour requests</h2>
        <button className="outline" onClick={refresh}>
          <RefreshCw />
          Refresh
        </button>
      </div>
      {!incoming.length && <p>No requests yet.</p>}
      {incoming.map((t) => (
        <Visit t={t} key={t.id} />
      ))}
    </section>
  );
}
