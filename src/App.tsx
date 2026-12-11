import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { format, parseISO } from "date-fns";
import {
  Heart,
  House,
  Image,
  CirclePlay,
  Box,
  Activity,
  BookOpen,
  CalendarDays,
  Users,
  Settings as SettingsIcon,
  ArrowRight,
  ArrowUpRight,
  Sprout,
  LockKeyhole,
  Check,
  Ruler,
  Feather,
  Sparkles,
  Leaf,
  CloudOff,
  Download,
  X,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useApp } from "./lib/store";
import { dateKey, pregnancyAge } from "./lib/pregnancy";
import { weeks } from "./lib/content";
import { Narration } from "./components/Narration";
import { DevelopmentVideo } from "./components/DevelopmentVideo";
import {
  animationGuides,
  canSaveDevelopmentVideo,
  developmentVideos,
  saveDevelopmentVideo,
} from "./lib/development-video";
import {
  Empty,
  EntryForm,
  Health,
  Journey,
  Planner,
  TaskList,
  Together,
  type FormKind,
} from "./components/Tools";
import { MoodCheckIn } from "./components/MoodCheckIn";
import Onboarding from "./components/Onboarding";
import Settings from "./components/Settings";
import { SproutArt, Welcome } from "./components/SproutArt";
import { WeekPicker } from "./components/WeekPicker";
const BabyScene = lazy(() => import("./components/BabyScene"));
const previewWeek = 11;
const nav = [
  { to: "/", label: "Today", icon: House },
  { to: "/health", label: "Health", icon: Heart },
  { to: "/journey", label: "Journey", icon: Image },
  { to: "/planner", label: "Planner", icon: CalendarDays },
  { to: "/together", label: "Together", icon: Users },
];
function Today({
  onSetup,
  onBackup,
  online,
}: {
  onSetup: () => void;
  onBackup: () => void;
  online: boolean;
}) {
  const { data, update } = useApp();
  const navigate = useNavigate();
  const [clock, setClock] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 60000);
    const refresh = () => setClock(new Date());
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const age = data.profile ? pregnancyAge(data.profile.dueDate, clock) : null;
  const [selected, setSelected] = useState<number | null>(null);
  const currentWeek = age?.week;
  const homeWeek = currentWeek ?? previewWeek;
  const week = selected ?? homeWeek;
  const isBrowsing = week !== homeWeek;
  useEffect(() => {
    if (selected === homeWeek) setSelected(null);
  }, [homeWeek, selected]);
  const content = weeks[week];
  const guide = animationGuides.get(week);
  const clip = developmentVideos.get(week);
  const [showIllustration, setShowIllustration] = useState(false);
  const mediaPanel = useRef<HTMLDivElement>(null);
  function showMedia(illustration: boolean, highlight = "") {
    setShowIllustration(illustration);
    setArea(highlight);
    mediaPanel.current?.scrollIntoView({
      block: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    if (currentWeek === undefined || !online || !canSaveDevelopmentVideo())
      return;
    const nextVideo = developmentVideos.get(currentWeek + 1);
    if (nextVideo) void saveDevelopmentVideo(nextVideo).catch(() => {});
  }, [currentWeek, online]);
  const [area, setArea] = useState(""),
    [form, setForm] = useState<FormKind | null>(null);
  const [allMilestones, setAllMilestones] = useState(true);

  function browseWeek(nextWeek: number) {
    setSelected(nextWeek === homeWeek ? null : nextWeek);
    setArea("");
  }
  const next = [...data.appointments]
    .filter((a) => a.date + a.time >= format(clock, "yyyy-MM-ddHH:mm"))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const greeting =
    clock.getHours() < 12
      ? "Good morning"
      : clock.getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  const name = data.profile?.name.trim();
  const homeTitle = data.profile
    ? `${greeting}${name ? `, ${name}` : ""}`
    : "Today";
  const nickname = data.profile?.nickname || "Your little one";
  return (
    <>
      <div className="today-intro page-intro">
        <div>
          <h1>{homeTitle}</h1>
        </div>
        <div className="today-date">
          <CalendarDays size={16} />
          <time dateTime={dateKey(clock)}>{format(clock, "EEEE, MMMM d")}</time>
        </div>
      </div>
      {!data.profile && (
        <div className="preview-banner">
          <span>
            <Sprout size={16} /> You’re exploring a preview.
          </span>
          <button onClick={onSetup}>
            Set up my pregnancy <ArrowRight size={14} />
          </button>
        </div>
      )}
      <section className="weekly-card" aria-label="Weekly development">
        <div className="week-overview">
          <div className="week-hero">
            <SproutArt />
            <div className="week-hero-copy" aria-live="polite">
              <div className="week-badge">
                {age
                  ? isBrowsing
                    ? "Browsing weeks"
                    : "Your pregnancy"
                  : "Preview"}
              </div>
              <h2>Week {week}</h2>
              {!isBrowsing && age && (
                <span className="week-age">
                  + {age.day} {age.day === 1 ? "day" : "days"}
                </span>
              )}
              {content && (
                <p>
                  {nickname} is about the size of a{" "}
                  <strong>{content.fruit}</strong>.
                </p>
              )}
              <span className="trimester-label">
                {week >= 28 ? "Third" : week >= 13 ? "Second" : "First"}{" "}
                trimester
              </span>
            </div>
          </div>
          <WeekPicker
            week={week}
            currentWeek={currentWeek}
            previewWeek={previewWeek}
            onSelect={browseWeek}
          />
          {clip && (
            <div
              className="week-media-actions"
              role="group"
              aria-label="Development view"
            >
              <button
                aria-pressed={!showIllustration}
                aria-controls="weekly-media"
                onClick={() => showMedia(false)}
              >
                <CirclePlay size={25} /> Weekly film
              </button>
              <button
                aria-pressed={showIllustration}
                aria-controls="weekly-media"
                onClick={() => showMedia(true)}
              >
                <Box size={25} /> Explore in 3D
              </button>
            </div>
          )}
        </div>
        <div className="week-media">
          <div
            ref={mediaPanel}
            id="weekly-media"
            className={`weekly-visual ${clip ? "has-video" : ""}`}
          >
            {clip && showIllustration ? (
              <Suspense
                fallback={
                  <div className="scene-fallback">
                    A little wonder is on its way…
                  </div>
                }
              >
                <BabyScene week={week} area={area} />
              </Suspense>
            ) : clip ? (
              <DevelopmentVideo
                key={clip.week}
                video={clip}
                online={online}
                autoSave={clip.week === currentWeek}
              />
            ) : (
              <div className="coming-scene">
                <Sprout size={72} strokeWidth={0.75} />
                <h3>Growing at your own pace.</h3>
                <p>Development videos cover weeks 3–42.</p>
              </div>
            )}
          </div>
          {clip && (
            <section className="card development-summary">
              <h2>
                {content?.title ??
                  guide?.title ??
                  `Development at week ${week}`}
              </h2>
              <p>{content?.description ?? guide?.description}</p>
            </section>
          )}
        </div>
        <MoodCheckIn title="Mood check-in" day={dateKey(clock)} />
      </section>
      {guide && !content && (
        <div className="week-details week-details-single">
          <Narration key={week} content={guide} />
        </div>
      )}
      {content && (
        <>
          <div className="week-details">
            <div className="measurements">
              <div>
                <span className="measure-icon">
                  <Ruler size={20} />
                </span>
                <div>
                  <span>Approx. length</span>
                  <b>
                    {data.profile?.units === "imperial"
                      ? (content.length / 2.54).toFixed(1)
                      : content.length}
                    <small>
                      {data.profile?.units === "imperial" ? "in" : "cm"}
                    </small>
                  </b>
                </div>
              </div>
              <div>
                <span className="measure-icon">
                  <Feather size={21} />
                </span>
                <div>
                  <span>Approx. weight</span>
                  <b>
                    {data.profile?.units === "imperial"
                      ? (content.weight / 28.35).toFixed(2)
                      : content.weight}
                    <small>
                      {data.profile?.units === "imperial" ? "oz" : "g"}
                    </small>
                  </b>
                </div>
              </div>
              <span className="measurement-note">
                Head to bottom.
                <br />
                Little ones grow at their own pace.
              </span>
            </div>
            <Narration key={week} content={content} />
          </div>
          <div className="content-reference">
            Approximate educational estimates, not scan measurements.{" "}
            <a href={content.source} target="_blank" rel="noreferrer">
              NHS week {week} ↗
            </a>
            <a
              href={
                week === 13
                  ? "https://www.pregnancyparenting.org.au/node/48"
                  : "https://www.pregnancyparenting.org.au/node/47"
              }
              target="_blank"
              rel="noreferrer"
            >
              Size references ↗
            </a>
            {data.profile?.multiples && (
              <span>
                Multiples: individual growth varies; discuss your babies’ growth
                with your clinician.
              </span>
            )}
          </div>
          <section className="milestones-section">
            <div className="section-heading">
              <h2>Week {week} milestones</h2>
              <button
                className="text-link"
                onClick={() => setAllMilestones(!allMilestones)}
              >
                {allMilestones ? "Show fewer" : "Show all"}
                <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="milestone-grid">
              {content.milestones
                .slice(0, allMilestones ? 3 : 1)
                .map((m, i) => (
                  <button
                    className={`milestone-card ${area === m.area ? "active" : ""}`}
                    key={m.title}
                    onClick={() =>
                      showMedia(true, area === m.area ? "" : m.area)
                    }
                  >
                    <span
                      className={`soft-icon ${["peach", "lilac", "lavender"][i]}`}
                    >
                      {i === 0 ? (
                        <Sparkles size={21} />
                      ) : i === 1 ? (
                        <Leaf size={21} />
                      ) : (
                        <Heart size={21} />
                      )}
                    </span>
                    <div>
                      <h3>{m.title}</h3>
                      <p>{m.text}</p>
                    </div>
                    <ArrowUpRight className="milestone-arrow" size={15} />
                  </button>
                ))}
            </div>
          </section>
        </>
      )}
      <div className="dashboard-grid">
        <section className="card appointment-card">
          <div className="section-heading">
            <h2>Next appointment</h2>
            <button className="text-link" onClick={() => navigate("/planner")}>
              View planner <ArrowUpRight size={14} />
            </button>
          </div>
          {next ? (
            <div className="next-appointment">
              <div className="date-block">
                <span>{format(parseISO(next.date), "MMM")}</span>
                <b>{format(parseISO(next.date), "d")}</b>
              </div>
              <div>
                <h3>{next.title}</h3>
                <p>
                  {format(
                    parseISO(next.date + "T" + next.time),
                    "EEE, MMM d · h:mm a",
                  )}
                </p>
                <small>{next.location || "Your next moment together"}</small>
              </div>
            </div>
          ) : (
            <Empty
              icon={CalendarDays}
              title="Something to look forward to"
              text="Keep your next appointment close."
              action="Add an appointment"
              onClick={() => setForm("appointment")}
            />
          )}
          <div className="appointment-footer">
            <span>
              <MessageIcon /> A question on your mind?
            </span>
            <button onClick={() => setForm("question")}>
              Save it for your doctor <ArrowRight size={12} />
            </button>
          </div>
        </section>
        <section className="card daily-card">
          <div className="section-heading">
            <h2>Care & tasks today</h2>
          </div>
          {data.medicines.slice(0, 2).map((m) => (
            <div key={m.id} className="task-row">
              <button
                className="task-check"
                aria-label={`Mark ${m.name} taken`}
                aria-pressed={m.takenOn.includes(dateKey())}
                onClick={() =>
                  update((d) => ({
                    ...d,
                    medicines: d.medicines.map((x) =>
                      x.id === m.id
                        ? {
                            ...x,
                            takenOn: x.takenOn.includes(dateKey())
                              ? x.takenOn.filter((day) => day !== dateKey())
                              : [...x.takenOn, dateKey()],
                          }
                        : x,
                    ),
                  }))
                }
              >
                {m.takenOn.includes(dateKey()) && <Check size={13} />}
              </button>
              <span>
                {m.name}
                <small>{m.time} · Your provider’s instructions</small>
              </span>
            </div>
          ))}
          <button className="care-link" onClick={() => navigate("/health")}>
            <span className="soft-icon lilac">
              <Activity size={18} />
            </span>
            <span>
              <b>Make a little space for yourself</b>
              <small>Check in with your mood & wellbeing</small>
            </span>
            <ArrowUpRight size={16} />
          </button>
          {data.tasks.some((t) => t.category === "Partner") ? (
            <TaskList category="Partner" limit={2} />
          ) : (
            <button className="care-link" onClick={() => setForm("task")}>
              <span className="soft-icon peach">
                <Users size={18} />
              </span>
              <span>
                <b>In this, together</b>
                <small>Add a little task for your partner</small>
              </span>
              <Plus size={16} />
            </button>
          )}
        </section>
      </div>
      {content && (
        <div className="maternal-card">
          <span className="soft-icon peach">
            <Heart size={22} />
          </span>
          <div>
            <h3>Changes you might notice</h3>
            <p>{content.maternal}</p>
            <small>
              For concerning symptoms, contact your care team. For urgent
              concerns, seek medical care.
            </small>
          </div>
        </div>
      )}
      <div className="memory-prompt">
        <div className="memory-doodle">
          <BookOpen size={36} strokeWidth={1} />
          <span>✧</span>
        </div>
        <div>
          <h3>These are the days you’ll want to remember.</h3>
          <p>
            A thought, a feeling, a tiny first. Save a little piece of today.
          </p>
        </div>
        <button className="button secondary" onClick={() => setForm("journal")}>
          Write a memory <ArrowUpRight size={15} />
        </button>
      </div>
      {data.profile && !data.lastBackup && (
        <div className="backup-prompt">
          <ShieldCheck size={16} />
          <span>Keep your story safe. Save your first encrypted backup.</span>
          <button className="text-link" onClick={onBackup}>
            Back up <ArrowRight size={13} />
          </button>
        </div>
      )}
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
function MessageIcon() {
  return <BookOpen size={13} />;
}
export default function App() {
  const { data, ready, error, pending, hydrate } = useApp();
  const [setup, setSetup] = useState(false),
    [settings, setSettings] = useState(false),
    [online, setOnline] = useState(navigator.onLine),
    [offlineDismissed, setOfflineDismissed] = useState(false);
  const [previewOpened, setPreviewOpened] = useState(
    () => sessionStorage.getItem("bumpora-preview") === "true",
  );
  const location = useLocation();
  const sectionTitle =
    nav.find((item) => item.to === location.pathname)?.label ?? "Today";
  const topbar = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);
  const [compactBar, setCompactBar] = useState(false);
  const hasProfile = Boolean(data.profile);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn("Offline setup unavailable", error);
    },
  });
  useEffect(() => {
    void hydrate();
    const on = () => setOnline(true),
      off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const protectPendingWrite = (event: BeforeUnloadEvent) => {
      if (useApp.getState().pending > 0) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", protectPendingWrite);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("beforeunload", protectPendingWrite);
    };
  }, [hydrate]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    const toolbar = topbar.current;
    const heading = main.current?.querySelector("h1");
    if (!toolbar || !heading) return;
    const phone = window.matchMedia("(max-width: 760px)");
    const updateTitle = () =>
      setCompactBar(
        phone.matches &&
          heading.getBoundingClientRect().bottom <= toolbar.offsetHeight,
      );
    updateTitle();
    window.addEventListener("scroll", updateTitle, { passive: true });
    window.addEventListener("resize", updateTitle);
    return () => {
      window.removeEventListener("scroll", updateTitle);
      window.removeEventListener("resize", updateTitle);
    };
  }, [hasProfile, location.pathname, previewOpened, ready, settings]);
  useEffect(() => {
    if (!offlineReady) return;
    const timer = setTimeout(() => setOfflineDismissed(true), 5000);
    return () => clearTimeout(timer);
  }, [offlineReady]);
  if (!ready)
    return (
      <div className="loading-screen">
        <Sprout size={35} />
        <h1>
          Bumpora<span>Pregnancy, together.</span>
        </h1>
      </div>
    );
  if (
    !data.profile &&
    !previewOpened &&
    location.pathname === "/" &&
    !settings
  ) {
    return (
      <>
        <Welcome
          onSetup={() => setSetup(true)}
          onPreview={() => {
            sessionStorage.setItem("bumpora-preview", "true");
            setPreviewOpened(true);
          }}
        />
        {setup && <Onboarding onClose={() => setSetup(false)} />}
      </>
    );
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <div className="brand-symbol">
            <Sprout size={25} />
          </div>
          <div>Bumpora</div>
        </NavLink>
        <nav aria-label="Main navigation">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Icon size={20} strokeWidth={1.65} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className="nav-item settings-link"
            onClick={() => setSettings(true)}
          >
            <SettingsIcon size={19} />
            <span>Your space & settings</span>
          </button>
          <div className="private-note">
            <LockKeyhole size={14} /> Stored on this device
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header
          className="topbar"
          ref={topbar}
          data-compact={compactBar || undefined}
        >
          <div className="breadcrumbs">
            Your journey <span>/</span> <b>{sectionTitle}</b>
          </div>
          <span className="mobile-toolbar-title" aria-hidden="true">
            {sectionTitle}
          </span>
          <div className="topbar-right">
            <span
              className="privacy-pill"
              data-quiet={(online && !pending && !error) || undefined}
              role="status"
              aria-label={
                pending
                  ? "Saving changes"
                  : error
                    ? "Save failed"
                    : "All changes saved"
              }
            >
              <span className="live-dot" />
              {pending
                ? "Saving on your device…"
                : error
                  ? "Check device storage"
                  : online
                    ? "On this device"
                    : "Offline"}
            </span>
            <button
              className="icon-btn header-settings"
              aria-label="Your space & settings"
              onClick={() => setSettings(true)}
            >
              <SettingsIcon size={19} />
            </button>
            <button
              className="avatar"
              aria-label="Open your pregnancy details"
              onClick={() => setSetup(true)}
            >
              {data.profile?.name ? (
                data.profile.name[0].toUpperCase()
              ) : (
                <Heart size={17} />
              )}
            </button>
          </div>
        </header>
        <main ref={main} id="main" tabIndex={-1}>
          {!online && (
            <div className="status-banner">
              <CloudOff size={16} /> You’re offline. Your saved records and
              downloaded app stay with you.
            </div>
          )}
          {error && (
            <div className="status-banner error" role="alert">
              {error}
            </div>
          )}
          {needRefresh && (
            <div className="status-banner">
              <Download size={16} />A new version is ready.
              <button onClick={() => updateServiceWorker(true)}>
                Update app
              </button>
              <button
                aria-label="Dismiss update"
                onClick={() => setNeedRefresh(false)}
              >
                <X size={14} />
              </button>
            </div>
          )}
          <Routes>
            <Route
              path="/"
              element={
                <Today
                  key={data.profile?.dueDate ?? "preview"}
                  onSetup={() => setSetup(true)}
                  onBackup={() => setSettings(true)}
                  online={online}
                />
              }
            />
            <Route path="/health" element={<Health />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/together" element={<Together />} />
            <Route
              path="*"
              element={
                <div className="card">
                  <h1>A little off the path.</h1>
                  <NavLink className="text-link" to="/">
                    Back to today <ArrowRight size={16} />
                  </NavLink>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={(event) => {
              if (
                location.pathname !== to ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              window.scrollTo(0, 0);
            }}
          >
            <span className="tab-symbol" aria-hidden="true">
              <Icon size={21} />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {offlineReady && !offlineDismissed && (
        <div className="offline-toast">
          <ShieldCheck size={18} />
          <span>Ready for your next offline visit.</span>
          <button
            aria-label="Dismiss offline message"
            onClick={() => setOfflineDismissed(true)}
          >
            <X size={14} />
          </button>
        </div>
      )}
      {setup && <Onboarding onClose={() => setSetup(false)} />}{" "}
      {settings && (
        <Settings
          onClose={() => setSettings(false)}
          onEdit={() => {
            setSettings(false);
            setSetup(true);
          }}
        />
      )}
    </div>
  );
}
