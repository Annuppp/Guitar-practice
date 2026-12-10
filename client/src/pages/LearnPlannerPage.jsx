import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  ExternalLink,
  Music2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Breadcrumbs from "../components/navigation/Breadcrumbs.jsx";
import "../styles/learn.css";

const KEY = "tonewood-learning-routines-v1",
  CHECK_KEY = "tonewood-learning-checks-v1";
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const AREAS = ["Guitar", "Vocals", "Music theory", "Song practice"];
const today = () => {
  const d = new Date();
  return keyOf(d);
};
const keyOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};
const startMonday = (date) => {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const mondayIndex = (date) => (date.getDay() + 6) % 7;
const dateLabel = (date) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
    date,
  );
const occurrenceKey = (date, id) => `${keyOf(date)}:${id}`;
const defaultDraft = (category = "Guitar") => ({
  title: category === "Vocals" ? "Vocal warm-up" : "Guitar practice",
  category,
  days: [0, 2, 4],
  time: "18:00",
  minutes: 25,
  note: "",
  links: [],
});

export default function LearnPlanner() {
  const [routines, setRoutines] = useState([]),
    [checks, setChecks] = useState({}),
    [loaded, setLoaded] = useState(false),
    [offset, setOffset] = useState(0),
    [view, setView] = useState("week"),
    [modal, setModal] = useState(false),
    [draft, setDraft] = useState(defaultDraft()),
    [editing, setEditing] = useState(null),
    [pendingDelete, setPendingDelete] = useState(""),
    [linkError, setLinkError] = useState("");
  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(KEY) || "[]"),
        c = JSON.parse(localStorage.getItem(CHECK_KEY) || "{}");
      setRoutines(Array.isArray(r) ? r : []);
      setChecks(c && typeof c === "object" ? c : {});
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(KEY, JSON.stringify(routines));
    localStorage.setItem(CHECK_KEY, JSON.stringify(checks));
  }, [routines, checks, loaded]);
  const anchor = useMemo(
    () => addDays(startMonday(new Date()), offset * 7),
    [offset],
  );
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(anchor, i)),
    [anchor],
  );
  const monthDays = useMemo(() => {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12),
      start = startMonday(first);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [anchor]);
  const weekEvents = days.flatMap((date) =>
    routines
      .filter((r) => r.days?.includes(mondayIndex(date)))
      .map((r) => ({
        routine: r,
        date,
        done: !!checks[occurrenceKey(date, r.id)],
      })),
  );
  const completeCount = weekEvents.filter((e) => e.done).length,
    plannedMinutes = weekEvents.reduce(
      (n, e) => n + Number(e.routine.minutes || 0),
      0,
    ),
    doneMinutes = weekEvents
      .filter((e) => e.done)
      .reduce((n, e) => n + Number(e.routine.minutes || 0), 0);
  const periodLabel =
    view === "week"
      ? `${dateLabel(days[0])} – ${dateLabel(days[6])}, ${days[6].getFullYear()}`
      : new Intl.DateTimeFormat("en", {
          month: "long",
          year: "numeric",
        }).format(anchor);
  function toggle(date, routine) {
    const key = occurrenceKey(date, routine.id);
    setChecks((current) => ({ ...current, [key]: !current[key] }));
  }
  function newRoutine(category = "Guitar") {
    setEditing(null);
    setDraft(defaultDraft(category));
    setLinkError("");
    setModal(true);
  }
  function editRoutine(routine) {
    setEditing(routine.id);
    setDraft({
      ...routine,
      days: [...(routine.days || [])],
      links: (routine.links || []).map((link) => ({ ...link })),
    });
    setLinkError("");
    setModal(true);
  }
  function saveRoutine(event) {
    event.preventDefault();
    const links = draft.links
      .filter((l) => l.label.trim() && l.url.trim())
      .map((l) => ({ ...l, label: l.label.trim(), url: l.url.trim() }));
    if (
      links.some((l) => {
        try {
          return !["http:", "https:"].includes(new URL(l.url).protocol);
        } catch {
          return true;
        }
      })
    ) {
      setLinkError("Use a full http or https link for each resource.");
      return;
    }
    const value = {
      ...draft,
      id: editing || crypto.randomUUID(),
      days: [...draft.days].sort(),
      minutes: Number(draft.minutes) || 15,
      links,
    };
    setRoutines((current) =>
      editing
        ? current.map((item) => (item.id === editing ? value : item))
        : [...current, value],
    );
    setModal(false);
  }
  function deleteRoutine() {
    setRoutines((current) =>
      current.filter((item) => item.id !== pendingDelete),
    );
    setPendingDelete("");
    setModal(false);
  }
  function eventCard(routine, date, compact = false) {
    const done = !!checks[occurrenceKey(date, routine.id)];
    return (
      <article
        className={`routine-card area-${routine.category.toLowerCase().replaceAll(" ", "-")} ${done ? "is-done" : ""}`}
        key={`${keyOf(date)}-${routine.id}`}
      >
        <button
          className="routine-check"
          aria-label={
            done ? "Mark routine incomplete" : "Mark routine complete"
          }
          onClick={() => toggle(date, routine)}
        >
          {done ? <Check size={13} /> : null}
        </button>
        <div className="routine-main">
          <span className="routine-area">{routine.category}</span>
          <b title={routine.title}>{routine.title}</b>
          {!compact && (
            <span className="routine-time">
              <Clock3 size={11} />
              {routine.time || "Any time"} · {routine.minutes} min
            </span>
          )}
          {!compact && routine.note && <small>{routine.note}</small>}
          {!compact && routine.links?.length > 0 && (
            <div className="routine-links">
              {routine.links.slice(0, 2).map((link) => (
                <a
                  key={link.id || link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  title={link.url}
                >
                  {link.label}
                  <ExternalLink size={10} />
                </a>
              ))}
              {routine.links.length > 2 && (
                <span>+{routine.links.length - 2}</span>
              )}
            </div>
          )}
        </div>
        <button
          className="routine-edit"
          aria-label={`Edit ${routine.title}`}
          onClick={() => editRoutine(routine)}
        >
          <Edit3 size={12} />
        </button>
      </article>
    );
  }
  return (
    <main className="learn-page">
      <Breadcrumbs current="LEARNING PLAN" />
      <section className="learn-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />A LITTLE PRACTICE, OFTEN
          </div>
          <h1>
            Build your <em>music routine.</em>
          </h1>
          <p>
            Plan guitar, vocals, and theory sessions. Add your own lesson links
            and mark each practice done.
          </p>
        </div>
        <button className="practice-primary" onClick={() => newRoutine()}>
          <Plus size={16} /> Add routine
        </button>
      </section>
      <section className="learn-stats">
        <article>
          <span>SESSIONS PLANNED</span>
          <b>{weekEvents.length}</b>
          <small>This week</small>
        </article>
        <article>
          <span>MINUTES ON THE PLAN</span>
          <b>
            {plannedMinutes}
            <i> min</i>
          </b>
          <small>Across your weekly routine</small>
        </article>
        <article className="learn-stat-done">
          <span>SESSIONS COMPLETED</span>
          <b>
            {completeCount}
            <i> / {weekEvents.length}</i>
          </b>
          <small>{doneMinutes} minutes checked off</small>
        </article>
        <article className="learn-stat-tip">
          <span>MAKE IT A HABIT</span>
          <b>
            {routines.length
              ? `${routines.length} routine${routines.length === 1 ? "" : "s"}`
              : "Start small"}
          </b>
          <small>
            {routines.length
              ? "Your weekly rhythm"
              : "Try a short guitar or vocal block"}
          </small>
        </article>
      </section>
      <section className="learning-calendar">
        <div className="calendar-toolbar">
          <div className="calendar-title">
            <span className="calendar-icon">
              <CalendarDays size={18} />
            </span>
            <div>
              <h2>{periodLabel}</h2>
              <p>
                {view === "week"
                  ? "Your weekly learning schedule"
                  : "A month at a glance"}
              </p>
            </div>
          </div>
          <div className="calendar-actions">
            <div className="view-toggle">
              <button
                className={view === "week" ? "active" : ""}
                onClick={() => setView("week")}
              >
                Week
              </button>
              <button
                className={view === "month" ? "active" : ""}
                onClick={() => setView("month")}
              >
                Month
              </button>
            </div>
            <button className="calendar-today" onClick={() => setOffset(0)}>
              Today
            </button>
            <button
              className="calendar-arrow"
              aria-label="Previous"
              onClick={() => setOffset((current) => current - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              className="calendar-arrow"
              aria-label="Next"
              onClick={() => setOffset((current) => current + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
        {view === "week" ? (
          <div className="week-grid">
            {days.map((date, i) => {
              const scheduled = routines.filter((r) => r.days?.includes(i));
              const isToday = keyOf(date) === today();
              return (
                <section
                  className={`week-day ${isToday ? "is-today" : ""}`}
                  key={keyOf(date)}
                >
                  <header>
                    <span>{WEEK[i]}</span>
                    <b>{date.getDate()}</b>
                  </header>
                  <div className="day-routines">
                    {scheduled.length ? (
                      scheduled.map((r) => eventCard(r, date))
                    ) : (
                      <button
                        className="day-add"
                        onClick={() => {
                          setDraft({
                            ...defaultDraft(i === 6 ? "Vocals" : "Guitar"),
                            days: [i],
                          });
                          setEditing(null);
                          setModal(true);
                        }}
                      >
                        <Plus size={12} /> Add
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="month-grid">
            <div className="month-weekdays">
              {WEEK.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="month-days">
              {monthDays.map((date) => {
                const inMonth = date.getMonth() === anchor.getMonth(),
                  scheduled = routines.filter((r) =>
                    r.days?.includes(mondayIndex(date)),
                  );
                return (
                  <section
                    className={`month-day ${inMonth ? "" : "outside"} ${keyOf(date) === today() ? "is-today" : ""}`}
                    key={keyOf(date)}
                  >
                    <header>
                      <span>{date.getDate()}</span>
                      <button
                        aria-label={`Add routine on ${dateLabel(date)}`}
                        onClick={() => {
                          setDraft({
                            ...defaultDraft(),
                            days: [mondayIndex(date)],
                          });
                          setEditing(null);
                          setModal(true);
                        }}
                      >
                        <Plus size={12} />
                      </button>
                    </header>
                    {scheduled.slice(0, 3).map((r) => eventCard(r, date, true))}
                    {scheduled.length > 3 && (
                      <small className="more-routines">
                        +{scheduled.length - 3} more
                      </small>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}
        {!routines.length && (
          <div className="learning-empty">
            <div className="empty-calendar-icon">
              <CalendarDays size={21} />
            </div>
            <div>
              <b>Your calendar is ready for a routine.</b>
              <span>
                Choose a few regular days for guitar or vocals. Add links to
                lessons, songs, or exercises.
              </span>
            </div>
            <button className="practice-primary" onClick={() => newRoutine()}>
              <Plus size={15} /> Create first routine
            </button>
          </div>
        )}
      </section>
      <section className="routine-library">
        <div className="routine-library-head">
          <div>
            <h2>Your routines</h2>
            <p>Reusable sessions appear on the days you choose.</p>
          </div>
          <div className="routine-shortcuts">
            <button onClick={() => newRoutine("Guitar")}>
              <Music2 size={14} /> Guitar
            </button>
            <button onClick={() => newRoutine("Vocals")}>
              <Music2 size={14} /> Vocals
            </button>
          </div>
        </div>
        {routines.length ? (
          <div className="routine-list">
            {routines.map((r) => (
              <article key={r.id}>
                <span
                  className={`routine-dot area-${r.category.toLowerCase().replaceAll(" ", "-")}`}
                />
                <div className="routine-summary">
                  <b>{r.title}</b>
                  <span>
                    {r.category} ·{" "}
                    {(r.days || []).map((d) => WEEK[d]).join(", ")} ·{" "}
                    {r.minutes} min
                  </span>
                </div>
                <span className="routine-resource-count">
                  {r.links?.length || 0} links
                </span>
                <button
                  className="routine-edit"
                  onClick={() => editRoutine(r)}
                  aria-label={`Edit ${r.title}`}
                >
                  <Edit3 size={14} />
                </button>
                <button
                  className="routine-delete"
                  onClick={() => {
                    setPendingDelete(r.id);
                    setModal(false);
                  }}
                  aria-label={`Delete ${r.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="routine-list-empty">
            Your routines will appear here. Create one for guitar practice,
            vocal warm-ups, or music theory.
          </div>
        )}
      </section>
      <div className="learn-save-note">
        <Check size={13} /> Your routine and check-ins save in this browser on
        this device.
      </div>
      {modal && (
        <div
          className="practice-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <section
            className="practice-modal learn-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="learn-modal-title"
          >
            <div className="modal-head">
              <div>
                <span className="modal-eyebrow">WEEKLY LEARNING PLAN</span>
                <h2 id="learn-modal-title">
                  {editing ? "Edit routine" : "Create a routine"}
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={saveRoutine}>
              <label>
                Routine name
                <input
                  required
                  maxLength="80"
                  placeholder="e.g. Vocal warm-up & scales"
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                />
              </label>
              <div className="form-row">
                <label>
                  Focus area
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value })
                    }
                  >
                    {AREAS.map((area) => (
                      <option key={area}>{area}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Duration
                  <select
                    value={draft.minutes}
                    onChange={(e) =>
                      setDraft({ ...draft, minutes: Number(e.target.value) })
                    }
                  >
                    {[10, 15, 20, 25, 30, 45, 60, 90].map((n) => (
                      <option key={n} value={n}>
                        {n} minutes
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label>Practice days</label>
              <div className="weekday-picker">
                {WEEK.map((day, i) => (
                  <label
                    className={draft.days.includes(i) ? "picked" : ""}
                    key={day}
                  >
                    <input
                      type="checkbox"
                      checked={draft.days.includes(i)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          days: e.target.checked
                            ? [...draft.days, i]
                            : draft.days.filter((d) => d !== i),
                        })
                      }
                    />
                    {day}
                  </label>
                ))}
              </div>
              {draft.days.length === 0 && (
                <small className="link-error">Choose at least one day.</small>
              )}
              <label>
                Time <span className="optional-label">OPTIONAL</span>
                <input
                  type="time"
                  value={draft.time || ""}
                  onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                />
              </label>
              <label>
                Session note <span className="optional-label">OPTIONAL</span>
                <textarea
                  rows="2"
                  maxLength="180"
                  placeholder="What will you work on?"
                  value={draft.note}
                  onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                />
              </label>
              <div className="learning-link-title">
                <div>
                  <b>Learning links</b>
                  <span>Videos, courses, exercises, or lyrics</span>
                </div>
                <button
                  className="add-link-row"
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      links: [
                        ...draft.links,
                        { id: crypto.randomUUID(), label: "", url: "" },
                      ],
                    })
                  }
                >
                  <Plus size={13} /> Add link
                </button>
              </div>
              {draft.links.map((link, i) => (
                <div className="link-editor-row" key={link.id}>
                  <div className="form-row">
                    <label>
                      Link label
                      <input
                        required
                        maxLength="40"
                        placeholder="e.g. Breath support lesson"
                        value={link.label}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            links: draft.links.map((l, n) =>
                              n === i ? { ...l, label: e.target.value } : l,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      URL
                      <input
                        required
                        type="url"
                        pattern="https?://.+"
                        placeholder="https://…"
                        value={link.url}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            links: draft.links.map((l, n) =>
                              n === i ? { ...l, url: e.target.value } : l,
                            ),
                          })
                        }
                      />
                    </label>
                  </div>
                  <button
                    className="remove-link"
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        links: draft.links.filter((_, n) => n !== i),
                      })
                    }
                  >
                    Remove link
                  </button>
                </div>
              ))}
              {linkError && <small className="link-error">{linkError}</small>}
              <div className="modal-actions">
                {editing && (
                  <button
                    type="button"
                    className="routine-delete-text"
                    onClick={() => {
                      setPendingDelete(editing);
                      setModal(false);
                    }}
                  >
                    Delete routine
                  </button>
                )}
                <button
                  type="button"
                  className="practice-cancel"
                  onClick={() => setModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="practice-primary"
                  type="submit"
                  disabled={!draft.days.length}
                >
                  {editing ? "Save changes" : "Save routine"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {pendingDelete && (
        <div className="practice-modal-backdrop">
          <section
            className="practice-modal confirm-routine-modal"
            role="dialog"
            aria-modal="true"
          >
            <h2>Delete this routine?</h2>
            <p>
              It will be removed from your calendar. Your previous check-ins
              stay saved.
            </p>
            <div className="modal-actions">
              <button
                className="practice-cancel"
                onClick={() => setPendingDelete("")}
              >
                Keep routine
              </button>
              <button className="confirm-delete" onClick={deleteRoutine}>
                Delete routine
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
