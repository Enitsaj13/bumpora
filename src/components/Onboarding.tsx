import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Heart, LockKeyhole, Sprout } from "lucide-react";
import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import { Modal } from "./Modal";
import { flushWrites, useApp } from "../lib/store";
import { calculateDueDate, dateKey, type DatingMethod } from "../lib/pregnancy";
export default function Onboarding({ onClose }: { onClose: () => void }) {
  const { data, update } = useApp();
  const [step, setStep] = useState(0),
    [method, setMethod] = useState<DatingMethod>(
      data.profile ? "due" : "gestation",
    );
  const [date, setDate] = useState(
      data.profile?.dueDate || dateKey(addDays(new Date(), 210)),
    ),
    [week, setWeek] = useState(10),
    [day, setDay] = useState(0),
    [embryo, setEmbryo] = useState(5);
  const [name, setName] = useState(data.profile?.name || ""),
    [nickname, setNickname] = useState(data.profile?.nickname || ""),
    [units, setUnits] = useState<"metric" | "imperial">(
      data.profile?.units || "metric",
    ),
    [multiples, setMultiples] = useState(data.profile?.multiples || false),
    [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (step === 0) {
      try {
        const due = calculateDueDate(method, date, week, day, embryo);
        const remaining = differenceInCalendarDays(parseISO(due), new Date());
        if (remaining < -21 || remaining > 280)
          throw new Error(
            "Please choose dates within a current pregnancy (up to 43 weeks).",
          );
        setStep(1);
      } catch (err) {
        setError((err as Error).message);
      }
      return;
    }
    if (step === 1) {
      setStep(2);
      return;
    }
    const dueDate = calculateDueDate(method, date, week, day, embryo);
    update((d) => ({
      ...d,
      profile: {
        name: name.trim(),
        nickname: nickname.trim(),
        dueDate,
        units,
        multiples,
        createdAt: d.profile?.createdAt || dateKey(),
      },
    }));
    await flushWrites();
    if (useApp.getState().error) {
      setError(useApp.getState().error);
      return;
    }
    onClose();
  }
  return (
    <Modal
      fitViewport
      title={
        data.profile ? "Your pregnancy details" : "Your journey starts here"
      }
      onClose={onClose}
    >
      <div className="onboarding-brand">
        <Sprout size={27} />
        <p>Pregnancy, together.</p>
      </div>
      <div className="step-indicator">
        {["Your pregnancy", "Make it yours", "Your privacy"].map((s, i) => (
          <span key={s} className={step >= i ? "active" : ""}>
            <b>{step > i ? <Check size={12} /> : i + 1}</b>
            {s}
          </span>
        ))}
      </div>
      <form onSubmit={submit}>
        {step === 0 && (
          <>
            <h3>Let’s find your place in the journey.</h3>
            <p className="muted">
              Your week advances automatically. You can update your due date
              whenever your care team adjusts it.
            </p>
            <label>
              Calculate using
              <select
                value={method}
                onChange={(e) => {
                  const m = e.target.value as DatingMethod;
                  setMethod(m);
                  setDate(
                    m === "due" ? dateKey(addDays(new Date(), 210)) : dateKey(),
                  );
                }}
              >
                <option value="gestation">Current pregnancy week & day</option>
                <option value="due">Estimated due date</option>
                <option value="lmp">First day of last menstrual period</option>
                <option value="ivf">IVF transfer date</option>
              </select>
            </label>
            {method === "gestation" ? (
              <div className="form-row">
                <label>
                  Completed weeks
                  <input
                    type="number"
                    min="0"
                    max="42"
                    required
                    value={week}
                    onChange={(e) => setWeek(Number(e.target.value))}
                  />
                </label>
                <label>
                  Additional days
                  <input
                    type="number"
                    min="0"
                    max="6"
                    required
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                  />
                </label>
              </div>
            ) : (
              <label>
                {method === "due"
                  ? "Estimated due date"
                  : method === "lmp"
                    ? "First day of your last period"
                    : "Transfer date"}
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
            )}
            {method === "ivf" && (
              <label>
                Embryo age at transfer
                <select
                  value={embryo}
                  onChange={(e) => setEmbryo(Number(e.target.value))}
                >
                  <option value="3">3 days</option>
                  <option value="5">5 days</option>
                  <option value="6">6 days</option>
                </select>
              </label>
            )}
            <p className="field-note">
              Week and day entries are anchored to today, {dateKey()}. Dating is
              an estimate; your clinician’s estimate takes priority.
            </p>
          </>
        )}
        {step === 1 && (
          <>
            <h3>A little more personal.</h3>
            <p className="muted">
              Your preferred name appears in the greeting on your home screen.
            </p>
            <label>
              Your preferred name <span className="optional">optional</span>
              <input
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
                placeholder="What should we call you?"
                autoComplete="given-name"
              />
            </label>
            <label>
              Baby’s nickname <span className="optional">optional</span>
              <input
                value={nickname}
                maxLength={60}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Little one"
              />
            </label>
            <div className="form-row">
              <label>
                Units
                <select
                  value={units}
                  onChange={(e) =>
                    setUnits(e.target.value as "metric" | "imperial")
                  }
                >
                  <option value="metric">Metric (cm, g)</option>
                  <option value="imperial">Imperial (in, oz)</option>
                </select>
              </label>
              <label>
                Your pregnancy
                <select
                  value={String(multiples)}
                  onChange={(e) => setMultiples(e.target.value === "true")}
                >
                  <option value="false">One baby</option>
                  <option value="true">Multiples</option>
                </select>
              </label>
            </div>
            <p className="field-note">
              English is available now. Filipino is planned for a later release.
            </p>
          </>
        )}
        {step === 2 && (
          <>
            <h3>Your space. Your choice.</h3>
            <div className="privacy-card">
              <LockKeyhole size={23} />
              <div>
                <b>Private from the very beginning</b>
                <p>
                  No account. Your information stays in this browser on this
                  device. No advertising or tracking. Export or delete it any
                  time.
                </p>
              </div>
            </div>
            <p className="muted">
              Health logs and documents stay private. You control which items
              are marked for future partner sharing. Device pairing is coming
              later.
            </p>
            <h4>Your gentle reminders</h4>
            {[
              ["weekly", "Weekly development update"],
              ["appointments", "Appointments and scans"],
              ["journal", "Journal check-in"],
              ["partner", "Partner tasks"],
            ].map(([key, title]) => (
              <label className="check-label" key={key}>
                <input
                  type="checkbox"
                  checked={data.preferences[key]}
                  onChange={(e) =>
                    update((d) => ({
                      ...d,
                      preferences: {
                        ...d.preferences,
                        [key]: e.target.checked,
                      },
                    }))
                  }
                />
                {title}
              </label>
            ))}
            <p className="field-note">
              These preferences are saved for your reminder setup. Background
              notifications are planned. Export appointments to your calendar
              for alerts. Bumpora does not replace professional prenatal care.
            </p>
            <div className="privacy-card small">
              <Heart size={18} />
              <p>
                Browser storage can be cleared. Save encrypted backups regularly
                to keep your memories safe.
              </p>
            </div>
          </>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          {step > 0 && (
            <button
              type="button"
              className="button secondary"
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
          )}
          <button className="button" type="submit">
            {step === 2 ? "Begin our journey" : "Continue"}
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </Modal>
  );
}
