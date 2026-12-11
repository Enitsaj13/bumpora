import { describe, it, expect } from "vitest";
import { calculateDueDate, pregnancyAge } from "./pregnancy";
const now = new Date(2026, 11, 11, 20, 30);
describe("Pregnancy dating", () => {
  it("anchors entered week and day to the entry date", () => {
    const due = calculateDueDate("gestation", "", 10, 6, 5, now);
    expect(pregnancyAge(due, now)).toMatchObject({ week: 10, day: 6 });
    expect(pregnancyAge(due, new Date(2026, 11, 12, 0, 1))).toMatchObject({
      week: 11,
      day: 0,
    });
  });
  it("advances through weeks 12 and 13 without hardcoding", () => {
    const due = calculateDueDate("gestation", "", 11, 0, 5, now);
    expect(pregnancyAge(due, new Date(2026, 11, 18))).toMatchObject({
      week: 12,
      day: 0,
    });
    expect(pregnancyAge(due, new Date(2026, 11, 25))).toMatchObject({
      week: 13,
      day: 0,
    });
  });
  it("accepts due date, LMP and day-3, day-5 and day-6 IVF transfers", () => {
    expect(calculateDueDate("due", "2027-07-02")).toBe("2027-07-02");
    expect(calculateDueDate("lmp", "2026-09-25")).toBe("2027-07-02");
    expect(calculateDueDate("ivf", "2026-10-14", 0, 0, 5)).toBe("2027-07-02");
    expect(calculateDueDate("ivf", "2026-10-12", 0, 0, 3)).toBe("2027-07-02");
    expect(calculateDueDate("ivf", "2026-10-15", 0, 0, 6)).toBe("2027-07-02");
  });
  it("uses local calendar days across a daylight saving transition", () => {
    const due = calculateDueDate(
      "gestation",
      "",
      11,
      6,
      5,
      new Date(2026, 2, 7, 23, 59),
    );
    expect(pregnancyAge(due, new Date(2026, 2, 8, 0, 1))).toMatchObject({
      week: 12,
      day: 0,
    });
  });
  it("handles due date updates and post-due pregnancies", () => {
    expect(pregnancyAge("2026-12-11", now)).toMatchObject({
      week: 40,
      day: 0,
      remaining: 0,
    });
    expect(pregnancyAge("2026-12-04", now)).toMatchObject({
      week: 41,
      day: 0,
      progress: 100,
    });
  });
});
