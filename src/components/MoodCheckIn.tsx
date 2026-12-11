import { Check, Frown, Laugh, Meh, Smile, Annoyed } from "lucide-react";
import { dateKey } from "../lib/pregnancy";
import { uid, useApp } from "../lib/store";

const moods = [
  { label: "Lovely", Icon: Laugh, color: "lilac" },
  { label: "Good", Icon: Smile, color: "blue" },
  { label: "Okay", Icon: Meh, color: "yellow" },
  { label: "Low", Icon: Frown, color: "peach" },
  { label: "Anxious", Icon: Annoyed, color: "rose" },
];

export function MoodCheckIn({
  title = "How are you feeling?",
  day = dateKey(),
}: {
  title?: string;
  day?: string;
}) {
  const { data, update } = useApp();
  const mood = data.logs.findLast(
    (log) => log.kind === "Mood" && log.date === day,
  )?.value;
  return (
    <section className="card mood-card">
      <h2>{title}</h2>
      <div className="moods" role="group" aria-label={title}>
        {moods.map(({ label, Icon, color }) => (
          <button
            key={label}
            aria-label={label}
            aria-pressed={mood === label}
            className={mood === label ? "active" : ""}
            onClick={() => {
              if (mood === label) return;
              update((d) => ({
                ...d,
                logs: [
                  ...d.logs.filter(
                    (l) => !(l.kind === "Mood" && l.date === day),
                  ),
                  { id: uid(), date: day, kind: "Mood", value: label },
                ],
              }));
            }}
          >
            <span className={`mood-face mood-${color}`}>
              <Icon size={22} aria-hidden="true" />
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="mood-result" role="status">
        {mood && (
          <>
            <Check size={14} /> {mood} · Saved privately
          </>
        )}
      </div>
    </section>
  );
}
