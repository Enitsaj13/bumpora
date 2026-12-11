import { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { firstVideoWeek, lastVideoWeek } from "../lib/development-video";
import { Modal } from "./Modal";

const trimesters = [
  { title: "First trimester", first: firstVideoWeek, last: 12 },
  { title: "Second trimester", first: 13, last: 27 },
  { title: "Third trimester", first: 28, last: lastVideoWeek },
];

function weekRange(first: number, last: number) {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export function WeekPicker({
  week,
  currentWeek,
  previewWeek,
  onSelect,
}: {
  week: number;
  currentWeek?: number;
  previewWeek: number;
  onSelect: (week: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const allWeeksButton = useRef<HTMLButtonElement>(null);
  const activeOption = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const homeWeek = currentWeek ?? previewWeek;
  const nearFirst = Math.max(
    firstVideoWeek,
    Math.min(lastVideoWeek - 4, week - 2),
  );

  function weekLabel(number: number) {
    return `Week ${number}${number === currentWeek ? ", current pregnancy week" : ""}`;
  }

  return (
    <>
      <div className="week-strip" role="group" aria-label="Browse nearby weeks">
        <button
          aria-label="Previous week"
          disabled={week <= firstVideoWeek}
          onClick={() => onSelect(Math.min(lastVideoWeek, week - 1))}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="week-days">
          {weekRange(nearFirst, nearFirst + 4).map((number) => (
            <button
              className="week-chip"
              key={number}
              aria-label={weekLabel(number)}
              aria-pressed={number === week}
              data-current={number === currentWeek || undefined}
              onClick={() => onSelect(number)}
            >
              {number}
            </button>
          ))}
        </div>
        <button
          aria-label="Next week"
          disabled={week >= lastVideoWeek}
          onClick={() => onSelect(Math.max(firstVideoWeek, week + 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="week-picker-actions">
        <button
          className="week-picker-button"
          ref={allWeeksButton}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <LayoutGrid size={16} /> All weeks
        </button>
        {week !== homeWeek && (
          <button
            className="text-link"
            onClick={() => {
              onSelect(homeWeek);
              allWeeksButton.current?.focus({ preventScroll: true });
            }}
          >
            Back to {currentWeek === undefined ? "preview" : `Week ${homeWeek}`}
          </button>
        )}
      </div>
      {open && (
        <Modal
          title="All weeks"
          sheet
          initialFocus={activeOption}
          onClose={() => setOpen(false)}
        >
          <p className="week-sheet-context">
            <span>Viewing Week {week}</span>
            {currentWeek !== undefined && (
              <span className="week-sheet-current">
                Your pregnancy · Week {currentWeek}
              </span>
            )}
          </p>
          <div className="week-sheet-scroll">
            {trimesters.map(({ title, first, last }) => (
              <section key={title} aria-labelledby={`${titleId}-${first}`}>
                <h3 id={`${titleId}-${first}`}>{title}</h3>
                <div className="week-sheet-options">
                  {weekRange(first, last).map((number) => (
                    <button
                      type="button"
                      className="week-chip"
                      key={number}
                      ref={number === week ? activeOption : undefined}
                      aria-label={weekLabel(number)}
                      aria-pressed={number === week}
                      data-current={number === currentWeek || undefined}
                      onClick={() => {
                        onSelect(number);
                        setOpen(false);
                      }}
                    >
                      {number}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
