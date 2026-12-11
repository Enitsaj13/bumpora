import { addMinutes, format, parseISO } from "date-fns";
import type { AppData } from "./store";
const escape = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
const stamp = (date: Date) => format(date, "yyyyMMdd'T'HHmmss");
// RFC 5545 limits content lines to 75 octets, including continuation spaces.
function fold(line: string) {
  let result = "",
    bytes = 0;
  for (const character of line) {
    const size = new TextEncoder().encode(character).length;
    if (bytes + size > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += character;
    bytes += size;
  }
  return result;
}
export function calendarText(appointments: AppData["appointments"]) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bumpora//Pregnancy together//EN",
    "CALSCALE:GREGORIAN",
    ...appointments.flatMap((a) => {
      const date = parseISO(a.date + "T" + a.time);
      return [
        "BEGIN:VEVENT",
        `UID:${a.id}@bumpora.local`,
        `DTSTAMP:${new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "")}`,
        `DTSTART:${stamp(date)}`,
        `DTEND:${stamp(addMinutes(date, 60))}`,
        `SUMMARY:${escape(a.title)}`,
        `LOCATION:${escape(a.location)}`,
        `DESCRIPTION:${escape(a.notes)}`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:Prenatal appointment",
        "TRIGGER:-PT1H",
        "END:VALARM",
        "END:VEVENT",
      ];
    }),
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
