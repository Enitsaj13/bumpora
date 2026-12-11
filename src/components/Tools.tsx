import { useEffect, useId, useState, type FormEvent } from "react";
import { addDays, addWeeks, format, parseISO, startOfWeek } from "date-fns";
import { Link } from "react-router-dom";
import {
  Plus,
  CalendarDays,
  Check,
  Trash2,
  Droplets,
  Moon,
  Bell,
  Stethoscope,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  Pill,
  Phone,
  MessageCircle,
  BookOpen,
  ImagePlus,
  File,
  Download,
  LockKeyhole,
  ClipboardList,
} from "lucide-react";
import {
  useApp,
  uid,
  db,
  todayLogs,
  flushWrites,
  type Attachment,
  type AppData,
} from "../lib/store";
import { dateKey } from "../lib/pregnancy";
import { download } from "../lib/backup";
import { calendarText } from "../lib/calendar";
import { Modal } from "./Modal";
import { SproutArt } from "./SproutArt";
import { MoodCheckIn } from "./MoodCheckIn";
export type FormKind =
  | "appointment"
  | "task"
  | "journal"
  | "medicine"
  | "question"
  | "contact"
  | "symptom"
  | "sleep";
export function Empty({
  icon: Icon = Heart,
  title,
  text,
  action,
  onClick,
}: {
  icon?: typeof Heart;
  title: string;
  text: string;
  action?: string;
  onClick?: () => void;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={23} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="text-link" onClick={onClick}>
          {action}
          <Plus size={14} />
        </button>
      )}
    </div>
  );
}
export function EntryForm({
  kind,
  onClose,
  appointmentDate,
  onAppointmentSaved,
  taskCategory,
}: {
  kind: FormKind;
  onClose: () => void;
  appointmentDate?: string;
  onAppointmentSaved?: (date: string) => void;
  taskCategory?: AppData["tasks"][number]["category"];
}) {
  const { update } = useApp();
  const formId = useId();
  const [error, setError] = useState("");
  const titles: Record<FormKind, string> = {
    appointment: "Add appointment",
    task: "Add task",
    journal: "Write a memory",
    medicine: "Add a provider-approved reminder",
    question: "Save a question",
    contact: "Add emergency contact",
    symptom: "Log a symptom",
    sleep: "Log sleep",
  };
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) || "").trim();
    const id = uid();
    setError("");
    if (kind === "appointment") {
      const date = get("date"),
        time = get("time");
      if (!date || !time) {
        setError("Choose a date and time.");
        return;
      }
      update((d) => ({
        ...d,
        appointments: [
          ...d.appointments,
          {
            id,
            title: get("title"),
            date,
            time,
            location: get("location"),
            notes: get("body"),
            shared: false,
          },
        ],
      }));
    }
    if (kind === "task")
      update((d) => ({
        ...d,
        tasks: [
          ...d.tasks,
          {
            id,
            title: get("title"),
            done: false,
            category: get("category") as AppData["tasks"][number]["category"],
            shared: false,
          },
        ],
      }));
    if (kind === "journal")
      update((d) => ({
        ...d,
        journals: [
          {
            id,
            date: get("date"),
            title: get("title"),
            body: get("body"),
            shared: false,
          },
          ...d.journals,
        ],
      }));
    if (kind === "medicine")
      update((d) => ({
        ...d,
        medicines: [
          ...d.medicines,
          {
            id,
            name: get("title"),
            instructions: get("body"),
            time: get("time"),
            takenOn: [],
          },
        ],
      }));
    if (kind === "question")
      update((d) => ({
        ...d,
        questions: [
          ...d.questions,
          { id, text: get("title"), done: false, shared: false },
        ],
      }));
    if (kind === "contact") {
      if (!/^[+\d\s()-]{3,30}$/.test(get("phone"))) {
        setError("Enter a valid phone number.");
        return;
      }
      update((d) => ({
        ...d,
        contacts: [
          ...d.contacts,
          { id, name: get("title"), phone: get("phone") },
        ],
      }));
    }
    if (kind === "symptom" || kind === "sleep")
      update((d) => ({
        ...d,
        logs: [
          ...d.logs,
          {
            id,
            date: dateKey(),
            kind: kind === "sleep" ? "Sleep" : "Symptom",
            value: kind === "sleep" ? get("hours") + " hours" : get("body"),
          },
        ],
      }));
    await flushWrites();
    if (useApp.getState().error) {
      setError(useApp.getState().error);
      return;
    }
    if (kind === "appointment") onAppointmentSaved?.(get("date"));
    onClose();
  }
  return (
    <Modal
      title={titles[kind]}
      onClose={onClose}
      sheet
      formAction={{
        id: formId,
        label: kind === "journal" ? "Save this memory" : "Save",
      }}
    >
      <form id={formId} className="entry-form" onSubmit={save}>
        {kind === "medicine" && (
          <div className="notice">
            <Pill size={20} />
            <p>
              Copy the name, dose and schedule from your healthcare provider’s
              instructions. Bumpora does not recommend medicines or doses.
              Reminders appear in the app; background medicine alerts are not
              available.
            </p>
          </div>
        )}
        {kind === "symptom" && (
          <p className="muted">
            A private note to share with your care team. This log does not
            assess or diagnose symptoms. Seek medical help for urgent concerns.
          </p>
        )}
        {!["sleep", "symptom"].includes(kind) && (
          <label>
            {kind === "contact"
              ? "Contact name"
              : kind === "medicine"
                ? "Medicine or vitamin name"
                : kind === "question"
                  ? "Your question"
                  : kind === "journal"
                    ? "Give this moment a title"
                    : "Title"}
            <input
              name="title"
              required
              maxLength={200}
              placeholder={
                kind === "journal"
                  ? "A tiny moment, a big feeling…"
                  : kind === "appointment"
                    ? "e.g. Our first ultrasound"
                    : kind === "task"
                      ? "e.g. Put together an appointment folder"
                      : ""
              }
            />
          </label>
        )}
        {["appointment", "journal"].includes(kind) && (
          <label>
            Date
            <input
              type="date"
              name="date"
              required
              defaultValue={
                kind === "appointment"
                  ? (appointmentDate ?? dateKey())
                  : dateKey()
              }
            />
          </label>
        )}
        {["appointment", "medicine"].includes(kind) && (
          <label>
            Time
            <input type="time" name="time" required defaultValue="09:00" />
          </label>
        )}
        {kind === "appointment" && (
          <label>
            Location <span className="optional">optional</span>
            <input
              name="location"
              maxLength={200}
              placeholder="Clinic or hospital"
            />
          </label>
        )}
        {kind === "task" && (
          <label>
            List
            <select name="category" defaultValue={taskCategory}>
              <option>Preparation</option>
              <option>Hospital bag</option>
              <option>Partner</option>
            </select>
          </label>
        )}
        {kind === "contact" && (
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              maxLength={30}
              required
              placeholder="+63…"
            />
          </label>
        )}
        {kind === "sleep" && (
          <label>
            Hours of sleep
            <input
              name="hours"
              type="number"
              required
              min="0"
              max="24"
              step="0.5"
              placeholder="7.5"
            />
          </label>
        )}
        {["journal", "medicine", "appointment", "symptom"].includes(kind) && (
          <label>
            {kind === "medicine"
              ? "Exact dose & instructions from your provider"
              : kind === "symptom"
                ? "What would you like to note?"
                : kind === "journal"
                  ? "Tell your story"
                  : "Notes (optional)"}
            <textarea
              name="body"
              required={kind !== "appointment"}
              rows={kind === "journal" ? 6 : 3}
              maxLength={15000}
              placeholder={
                kind === "medicine"
                  ? "Enter only instructions already given to you."
                  : "There’s no right way to write this. Just your way."
              }
            />
          </label>
        )}
        {kind === "medicine" && (
          <label className="check-label">
            <input type="checkbox" required />
            These instructions were given by my healthcare provider.
          </label>
        )}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
export function TaskList({
  category,
  limit,
}: {
  category?: AppData["tasks"][number]["category"];
  limit?: number;
}) {
  const { data, update } = useApp();
  const tasks = data.tasks
    .filter((t) => !category || t.category === category)
    .slice(0, limit);
  return (
    <div className="task-list">
      {tasks.map((t) => (
        <div className={`task-row ${t.done ? "done" : ""}`} key={t.id}>
          <button
            className="task-check"
            aria-label={`${t.done ? "Uncheck" : "Complete"} ${t.title}`}
            aria-pressed={t.done}
            onClick={() =>
              update((d) => ({
                ...d,
                tasks: d.tasks.map((item) =>
                  item.id === t.id ? { ...item, done: !item.done } : item,
                ),
              }))
            }
          >
            {t.done && <Check size={13} />}
          </button>
          <span>
            {t.title}
            <small>{t.category}</small>
          </span>
          <button
            className="icon-btn subtle-delete"
            aria-label={`Delete task ${t.title}`}
            onClick={() =>
              update((d) => ({
                ...d,
                tasks: d.tasks.filter((item) => item.id !== t.id),
              }))
            }
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
export function Planner() {
  const { data, update } = useApp();
  const [form, setForm] = useState<FormKind | null>(null),
    [filter, setFilter] = useState<
      "All" | AppData["tasks"][number]["category"]
    >("All");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendarStart, setCalendarStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const calendarDays = Array.from({ length: 7 }, (_, index) =>
    addDays(calendarStart, index),
  );
  const category = filter === "All" ? undefined : filter;
  const appointments = [...data.appointments].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const shownAppointments = selectedDate
    ? appointments.filter((a) => a.date === selectedDate)
    : appointments;
  function shiftCalendar(weeks: number) {
    setCalendarStart((start) => addWeeks(start, weeks));
    setSelectedDate(null);
  }
  return (
    <>
      <PageIntro
        title="Planner"
        text="Appointments, checklists, and preparations."
        action="Add appointment"
        onAction={() => setForm("appointment")}
      />
      <div className="two-columns planner-layout">
        <section className="card planner-appointments">
          <div className="planner-calendar">
            <div className="calendar-month">
              <button
                className="icon-btn"
                aria-label="Previous calendar week"
                onClick={() => shiftCalendar(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <strong aria-live="polite">
                {format(calendarStart, "MMM yyyy")}
                {format(calendarStart, "MM") !==
                  format(calendarDays[6], "MM") &&
                  ` – ${format(calendarDays[6], "MMM yyyy")}`}
              </strong>
              <button
                className="icon-btn"
                aria-label="Next calendar week"
                onClick={() => shiftCalendar(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <div
              className="calendar-days"
              role="group"
              aria-label="Filter appointments by date"
            >
              {calendarDays.map((day) => {
                const key = dateKey(day);
                const hasAppointment = appointments.some((a) => a.date === key);
                return (
                  <button
                    key={key}
                    aria-label={`${format(day, "EEEE, MMMM d, yyyy")}${hasAppointment ? ", has appointments" : ""}`}
                    aria-current={key === dateKey() ? "date" : undefined}
                    aria-pressed={selectedDate === key}
                    onClick={() =>
                      setSelectedDate(selectedDate === key ? null : key)
                    }
                  >
                    <span>{format(day, "EEE")}</span>
                    <b>{format(day, "d")}</b>
                    <span
                      className="calendar-dot"
                      data-filled={hasAppointment || undefined}
                    />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="section-heading">
            <h2>
              {selectedDate
                ? format(parseISO(selectedDate), "MMM d") + " appointments"
                : "Appointments"}
            </h2>
            <button
              className="text-link"
              disabled={!appointments.length}
              onClick={() =>
                download(
                  new Blob([calendarText(appointments)], {
                    type: "text/calendar;charset=utf-8",
                  }),
                  "bumpora-appointments.ics",
                )
              }
            >
              <Download size={15} /> Calendar
            </button>
          </div>
          {!!appointments.length && (
            <p className="field-note">
              Import the calendar file on your iPhone to get an alert one hour
              before each appointment.
            </p>
          )}
          {selectedDate && (
            <button className="text-link" onClick={() => setSelectedDate(null)}>
              Show all appointments
            </button>
          )}
          {!shownAppointments.length ? (
            <Empty
              icon={CalendarDays}
              title={
                selectedDate
                  ? "Nothing planned for this day"
                  : "No appointments yet"
              }
              text="Add prenatal visits, scans or lab schedules."
              action="Add an appointment"
              onClick={() => setForm("appointment")}
            />
          ) : (
            shownAppointments.map((a) => (
              <div className="appointment-row" key={a.id}>
                <div className="date-block">
                  <span>{format(parseISO(a.date), "MMM")}</span>
                  <b>{format(parseISO(a.date), "d")}</b>
                </div>
                <div>
                  <b>{a.title}</b>
                  <p>
                    {format(parseISO(a.date + "T" + a.time), "EEE, h:mm a")}
                    {a.location && ` · ${a.location}`}
                  </p>
                  {a.notes && <p>{a.notes}</p>}
                  <label className="inline-checkbox">
                    <input
                      type="checkbox"
                      checked={a.shared}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          appointments: d.appointments.map((x) =>
                            x.id === a.id
                              ? { ...x, shared: e.target.checked }
                              : x,
                          ),
                        }))
                      }
                    />
                    Mark for partner sharing
                  </label>
                </div>
                <button
                  className="icon-btn"
                  aria-label={`Delete appointment ${a.title}`}
                  onClick={() =>
                    update((d) => ({
                      ...d,
                      appointments: d.appointments.filter((x) => x.id !== a.id),
                    }))
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </section>
        <section className="card">
          <div className="section-heading">
            <h2>Checklists</h2>
            <button
              className="icon-btn"
              aria-label="Add task"
              onClick={() => setForm("task")}
            >
              <Plus size={19} />
            </button>
          </div>
          <div
            className="tabs segmented-control"
            role="group"
            aria-label="Lists"
          >
            {(["All", "Preparation", "Hospital bag", "Partner"] as const).map(
              (f) => (
                <button
                  className={filter === f ? "active" : ""}
                  aria-pressed={filter === f}
                  key={f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ),
            )}
          </div>
          <TaskList category={category} />
          {!data.tasks.some(
            (task) => !category || task.category === category,
          ) && (
            <Empty
              icon={ClipboardList}
              title="No tasks in this list yet"
              text="Add a preparation, hospital-bag or partner task."
            />
          )}
          <button className="add-row" onClick={() => setForm("task")}>
            <Plus size={16} /> Add a task
          </button>
        </section>
      </div>
      {form && (
        <EntryForm
          kind={form}
          appointmentDate={selectedDate ?? undefined}
          taskCategory={category}
          onAppointmentSaved={(date) => {
            setCalendarStart(startOfWeek(parseISO(date), { weekStartsOn: 1 }));
            if (selectedDate) setSelectedDate(date);
          }}
          onClose={() => setForm(null)}
        />
      )}
    </>
  );
}
export function Health() {
  const { data, update } = useApp();
  const [form, setForm] = useState<FormKind | null>(null);
  const [showAll, setShowAll] = useState(false);
  const water = todayLogs(data, "Hydration").reduce(
    (sum, l) => sum + Number(l.value),
    0,
  );
  return (
    <>
      <PageIntro title="Health" />
      <div className="health-top">
        <MoodCheckIn />
        <section className="card water-card">
          <div className="section-heading">
            <h2>Hydration</h2>
            <Droplets size={21} />
          </div>
          <div className="hydration-display">
            <div className="water-total" aria-live="polite">
              {data.profile?.units === "imperial"
                ? (water / 29.574).toFixed(0)
                : water}
              <span>
                {data.profile?.units === "imperial" ? "fl oz" : "ml"} today
              </span>
            </div>
            <div className="hydration-glasses" aria-hidden="true">
              {[1, 2, 3].map((glass) => (
                <span
                  className="hydration-glass"
                  data-filled={water >= glass * 250 || undefined}
                  key={glass}
                />
              ))}
            </div>
          </div>
          <div className="water-controls">
            <button
              className="button secondary"
              onClick={() =>
                update((d) => {
                  const last = todayLogs(d, "Hydration").at(-1);
                  return {
                    ...d,
                    logs: d.logs.filter((l) => l.id !== last?.id),
                  };
                })
              }
              disabled={!water}
            >
              Undo
            </button>
            <button
              className="button"
              onClick={() =>
                update((d) => ({
                  ...d,
                  logs: [
                    ...d.logs,
                    {
                      id: uid(),
                      date: dateKey(),
                      kind: "Hydration",
                      value: "250",
                    },
                  ],
                }))
              }
            >
              <Plus size={15} />
              {data.profile?.units === "imperial" ? "8.5 fl oz" : "250 ml"}
            </button>
          </div>
          <p className="field-note">Follow your care team’s guidance.</p>
        </section>
      </div>
      <div className="health-quick-actions">
        <button onClick={() => setForm("sleep")}>
          <span className="list-symbol sleep-symbol">
            <Moon size={18} />
          </span>
          <b>Sleep</b>
          {todayLogs(data, "Sleep").at(-1) && (
            <small>{todayLogs(data, "Sleep").at(-1)?.value}</small>
          )}
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setForm("symptom")}>
          <span className="list-symbol symptom-symbol">
            <Stethoscope size={18} />
          </span>
          <b>Symptoms</b>
          <ChevronRight size={18} />
        </button>
        <details className="health-disclosure">
          <summary>
            <span className="list-symbol">
              <Bell size={18} />
            </span>
            <b>Care reminders</b>
            <ChevronDown size={18} />
          </summary>
          <section className="health-disclosure-content">
            <p className="field-note">
              Only medicines and vitamins instructed by your provider.
            </p>
            {!data.medicines.length ? (
              <Empty
                icon={Pill}
                title="No care reminders yet"
                text="Add your provider’s exact instructions to keep them close."
                action="Add a care reminder"
                onClick={() => setForm("medicine")}
              />
            ) : (
              data.medicines.map((m) => (
                <div className="medicine-row" key={m.id}>
                  <Pill size={19} />
                  <div>
                    <b>{m.name}</b>
                    <p>{m.instructions}</p>
                    <small>{m.time}</small>
                  </div>
                  <button
                    className={`task-check ${m.takenOn.includes(dateKey()) ? "checked" : ""}`}
                    aria-label={`Mark ${m.name} taken today`}
                    aria-pressed={m.takenOn.includes(dateKey())}
                    onClick={() =>
                      update((d) => ({
                        ...d,
                        medicines: d.medicines.map((x) =>
                          x.id === m.id
                            ? {
                                ...x,
                                takenOn: x.takenOn.includes(dateKey())
                                  ? x.takenOn.filter((t) => t !== dateKey())
                                  : [...x.takenOn, dateKey()],
                              }
                            : x,
                        ),
                      }))
                    }
                  >
                    {m.takenOn.includes(dateKey()) && <Check size={13} />}
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Delete reminder ${m.name}`}
                    onClick={() =>
                      update((d) => ({
                        ...d,
                        medicines: d.medicines.filter((x) => x.id !== m.id),
                      }))
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
            {!!data.medicines.length && (
              <button className="add-row" onClick={() => setForm("medicine")}>
                <Plus size={16} /> Add a care reminder
              </button>
            )}
          </section>
        </details>
      </div>
      <section className="health-history">
        <button
          className="text-link"
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Hide" : "View"} recent logs <ChevronDown size={16} />
        </button>
        {showAll && (
          <div className="recent-logs">
            {data.logs.length ? (
              data.logs
                .slice(-20)
                .reverse()
                .map((l) => (
                  <div key={l.id}>
                    <b>{l.kind}</b>
                    <span>{l.value}</span>
                    <small>{l.date}</small>
                    <button
                      className="icon-btn"
                      aria-label={`Delete ${l.kind} log`}
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          logs: d.logs.filter((x) => x.id !== l.id),
                        }))
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
            ) : (
              <p className="muted">Your check-ins will appear here.</p>
            )}
          </div>
        )}
      </section>
      <div className="two-columns">
        <section className="card">
          <div className="section-heading">
            <h2>For your next appointment</h2>
            <MessageCircle size={20} />
          </div>
          {data.questions.map((q) => (
            <div className={`task-row ${q.done ? "done" : ""}`} key={q.id}>
              <button
                className="task-check"
                aria-label={`Mark question answered: ${q.text}`}
                aria-pressed={q.done}
                onClick={() =>
                  update((d) => ({
                    ...d,
                    questions: d.questions.map((x) =>
                      x.id === q.id ? { ...x, done: !x.done } : x,
                    ),
                  }))
                }
              >
                {q.done && <Check size={13} />}
              </button>
              <span>{q.text}</span>
              <button
                className="icon-btn"
                aria-label="Delete question"
                onClick={() =>
                  update((d) => ({
                    ...d,
                    questions: d.questions.filter((x) => x.id !== q.id),
                  }))
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {!data.questions.length && (
            <p className="muted spacious">
              No question is too small. Save what’s on your mind before your
              next visit.
            </p>
          )}
          <button className="add-row" onClick={() => setForm("question")}>
            <Plus size={15} /> Save a question
          </button>
        </section>
        <section className="card">
          <div className="section-heading">
            <h2>Emergency contacts</h2>
            <button
              className="icon-btn"
              aria-label="Add emergency contact"
              onClick={() => setForm("contact")}
            >
              <Plus size={18} />
            </button>
          </div>
          {!data.contacts.length && (
            <p className="muted spacious">
              Keep your doctor, hospital and trusted contacts a tap away. For an
              emergency, call your local emergency number.
            </p>
          )}
          {data.contacts.map((c) => (
            <div className="contact-row" key={c.id}>
              <span className="soft-icon lilac">
                <Phone size={18} />
              </span>
              <div>
                <b>{c.name}</b>
                <small>{c.phone}</small>
              </div>
              <a
                className="button secondary small"
                href={`tel:${c.phone.replace(/[^+\d]/g, "")}`}
              >
                Call
              </a>
              <button
                className="icon-btn"
                aria-label={`Delete contact ${c.name}`}
                onClick={() =>
                  update((d) => ({
                    ...d,
                    contacts: d.contacts.filter((x) => x.id !== c.id),
                  }))
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </section>
      </div>
      {form && <EntryForm kind={form} onClose={() => setForm(null)} />}
    </>
  );
}
function AttachmentTile({
  file,
  onDelete,
}: {
  file: Attachment;
  onDelete: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const object = URL.createObjectURL(file.blob);
    setUrl(object);
    return () => URL.revokeObjectURL(object);
  }, [file]);
  return (
    <div className="attachment">
      {file.type.startsWith("image/") ? (
        <a href={url} target="_blank" rel="noreferrer">
          <img src={url} alt={file.name} />
        </a>
      ) : (
        <div className="file-placeholder">
          <File size={35} />
        </div>
      )}
      <div>
        <span title={file.name}>{file.name}</span>
        <small>{file.date} · Private</small>
        <div>
          <button
            className="text-link"
            onClick={() => download(file.blob, file.name)}
          >
            <Download size={13} /> Save
          </button>
          <button
            className="icon-btn"
            aria-label={`Delete ${file.name}`}
            onClick={onDelete}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
export function Journey() {
  const { data, update } = useApp();
  const [form, setForm] = useState<FormKind | null>(null),
    [files, setFiles] = useState<Attachment[]>([]),
    [error, setError] = useState(""),
    [tab, setTab] = useState("Memories");
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    db.attachments
      .orderBy("date")
      .reverse()
      .toArray()
      .then(setFiles)
      .catch(() => setError("Could not open your files."));
  }, []);
  async function upload(selected: FileList | null) {
    if (!selected?.length || uploading) return;
    setUploading(true);
    useApp.setState(({ pending }) => ({ pending: pending + 1 }));
    setError("");
    try {
      for (const file of Array.from(selected)) {
        if (file.size > 15 * 1024 * 1024)
          throw new Error("Choose files under 15 MB each.");
        if (
          ![
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/heic",
            "image/heif",
            "application/pdf",
          ].includes(file.type)
        )
          throw new Error("Choose a JPG, PNG, WebP, HEIC image or PDF.");
        await db.attachments.add({
          id: uid(),
          name: file.name,
          type: file.type,
          date: dateKey(),
          blob: file,
        });
      }
      setFiles(await db.attachments.orderBy("date").reverse().toArray());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      useApp.setState(({ pending }) => ({ pending: pending - 1 }));
    }
  }
  return (
    <>
      <PageIntro
        title="Journey"
        text="Your memories, photos, and documents."
        action={tab === "Memories" ? "Write a memory" : undefined}
        onAction={() => setForm("journal")}
      />
      <div
        className="page-tabs tabs segmented-control"
        role="group"
        aria-label="Journey sections"
      >
        {["Memories", "Photos & documents"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={tab === t ? "active" : ""}
            aria-pressed={tab === t}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Memories" ? (
        <div className="journal-grid">
          {data.journals.map((j) => (
            <article className="journal-card card" key={j.id}>
              <span className="journal-emblem" aria-hidden="true">
                <Heart size={22} />
              </span>
              <span className="eyebrow">
                {format(parseISO(j.date), "MMMM d, yyyy")}
              </span>
              <h2>{j.title}</h2>
              <p className="journal-body">{j.body}</p>
              <div className="journal-footer">
                <label className="inline-checkbox">
                  <input
                    type="checkbox"
                    checked={j.shared}
                    onChange={(e) =>
                      update((d) => ({
                        ...d,
                        journals: d.journals.map((x) =>
                          x.id === j.id
                            ? { ...x, shared: e.target.checked }
                            : x,
                        ),
                      }))
                    }
                  />
                  {j.shared ? "Marked for partner" : "Only you"}
                </label>
                <button
                  className="icon-btn"
                  aria-label={`Delete memory ${j.title}`}
                  onClick={() =>
                    update((d) => ({
                      ...d,
                      journals: d.journals.filter((x) => x.id !== j.id),
                    }))
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
          {!data.journals.length && (
            <div className="card journey-empty">
              <Empty
                icon={BookOpen}
                title="Your story starts here"
                text="Save a first, a feeling, or something you want to remember."
              />
            </div>
          )}
        </div>
      ) : (
        <section
          className="card journey-files"
          aria-busy={uploading || undefined}
        >
          <div className="section-heading">
            <div>
              <h2>Photos & documents</h2>
              <p className="muted">
                Bump photos, ultrasounds and medical documents. Private by
                default.
              </p>
            </div>
            <label className="button upload-button">
              <ImagePlus size={16} /> Add files
              <input
                type="file"
                disabled={uploading}
                multiple
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
                onChange={(e) => {
                  void upload(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <p className="field-note">
            Up to 15 MB per file. HEIC previews depend on your device; originals
            can always be downloaded.
          </p>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          {files.length ? (
            <div className="attachment-grid">
              {files.map((file) => (
                <AttachmentTile
                  key={file.id}
                  file={file}
                  onDelete={async () => {
                    useApp.setState(({ pending }) => ({
                      pending: pending + 1,
                    }));
                    try {
                      await db.attachments.delete(file.id);
                      setFiles((current) =>
                        current.filter((x) => x.id !== file.id),
                      );
                    } catch {
                      setError("Could not delete that file.");
                    } finally {
                      useApp.setState(({ pending }) => ({
                        pending: pending - 1,
                      }));
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <Empty
              icon={ImagePlus}
              title="No files yet"
              text="Add bump photos, ultrasound images or documents."
            />
          )}
        </section>
      )}
      {form && <EntryForm kind={form} onClose={() => setForm(null)} />}
    </>
  );
}
export function Together() {
  const { data, update } = useApp();
  const [form, setForm] = useState<FormKind | null>(null);
  return (
    <>
      <PageIntro
        title="Together"
        text="Plan with your partner, one task at a time."
      />
      <div className="together-banner">
        <SproutArt pair />
      </div>
      <div className="two-columns together-layout">
        <section className="card partner-card">
          <div className="section-heading">
            <h2>Partner tasks</h2>
            <button
              className="icon-btn"
              aria-label="Add partner task"
              onClick={() => setForm("task")}
            >
              <Plus size={18} />
            </button>
          </div>
          <TaskList category="Partner" />
          {!data.tasks.some((t) => t.category === "Partner") && (
            <div className="partner-empty">
              <p className="muted">Add something your partner can help with.</p>
              <button className="text-link" onClick={() => setForm("task")}>
                <Plus size={15} /> Add a partner task
              </button>
            </div>
          )}
        </section>
        <section className="card sharing-card">
          <div className="section-heading">
            <h2>Selected for future sharing</h2>
            <LockKeyhole size={19} />
          </div>
          <p className="muted">
            Nothing is sent to another device. You can change what’s selected
            anytime.
          </p>
          <div className="sharing-summary">
            <Link to="/planner">
              <CalendarDays size={18} />
              <span>Appointments</span>
              <b>{data.appointments.filter((x) => x.shared).length}</b>
              <ChevronRight size={16} />
            </Link>
            <Link to="/journey">
              <BookOpen size={18} />
              <span>Memories</span>
              <b>{data.journals.filter((x) => x.shared).length}</b>
              <ChevronRight size={16} />
            </Link>
            <div>
              <LockKeyhole size={18} />
              <span>Health logs & documents</span>
              <small>Always private</small>
            </div>
          </div>
        </section>
        <section className="card">
          <div className="section-heading">
            <h2>Questions to ask together</h2>
            <button
              className="icon-btn"
              aria-label="Add question for doctor"
              onClick={() => setForm("question")}
            >
              <Plus size={18} />
            </button>
          </div>
          {!data.questions.length && (
            <p className="muted spacious">
              Write down your questions in Health, then choose which ones belong
              in your future shared space.
            </p>
          )}
          {data.questions.map((q) => (
            <label className="check-label sharing-question" key={q.id}>
              <input
                type="checkbox"
                checked={q.shared}
                onChange={(e) =>
                  update((d) => ({
                    ...d,
                    questions: d.questions.map((x) =>
                      x.id === q.id ? { ...x, shared: e.target.checked } : x,
                    ),
                  }))
                }
              />
              <span>
                {q.text}
                <small>
                  {q.shared ? "Marked for partner sharing" : "Private"}
                </small>
              </span>
            </label>
          ))}
        </section>
      </div>
      <p className="device-note">
        <Smartphone size={15} /> Stored on this device
      </p>
      {form && (
        <EntryForm
          kind={form}
          taskCategory="Partner"
          onClose={() => setForm(null)}
        />
      )}
    </>
  );
}
export function PageIntro({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="page-intro">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {action && (
        <button
          className="button page-action"
          aria-label={action}
          onClick={onAction}
        >
          <Plus size={18} />
          <span>{action}</span>
        </button>
      )}
    </div>
  );
}
