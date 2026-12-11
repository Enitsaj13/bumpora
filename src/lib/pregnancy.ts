import {
  addDays,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfDay,
} from "date-fns";
export type DatingMethod = "due" | "lmp" | "gestation" | "ivf";
export function dateKey(date = new Date()) {
  return format(date, "yyyy-MM-dd");
}
export function calculateDueDate(
  method: DatingMethod,
  value: string,
  weeks = 10,
  days = 0,
  embryoAge = 5,
  now = new Date(),
) {
  if (method === "gestation")
    return dateKey(addDays(startOfDay(now), 280 - (weeks * 7 + days)));
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) throw new Error("Choose a valid date.");
  return dateKey(
    addDays(
      date,
      method === "lmp" ? 280 : method === "ivf" ? 266 - embryoAge : 0,
    ),
  );
}
export function pregnancyAge(dueDate: string, now = new Date()) {
  const totalDays =
    280 - differenceInCalendarDays(parseISO(dueDate), startOfDay(now));
  return {
    totalDays,
    week: Math.floor(Math.max(0, totalDays) / 7),
    day: Math.max(0, totalDays) % 7,
    remaining: Math.max(0, 280 - totalDays),
    progress: Math.max(0, Math.min(100, (totalDays / 280) * 100)),
  };
}
