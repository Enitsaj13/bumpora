import { it, expect } from "vitest";
import { calendarText } from "./calendar";
it("exports local appointments with an alert and escapes event injection", () => {
  const ics = calendarText([
    {
      id: "event-1",
      title: "Scan, with partner",
      date: "2027-01-03",
      time: "09:30",
      location: "Clinic; A",
      notes: "Question\nEND:VEVENT",
      shared: false,
    },
  ]);
  expect(ics).toContain("DTSTART:20270103T093000");
  expect(ics).toContain("DTEND:20270103T103000");
  expect(ics).toContain("TRIGGER:-PT1H");
  expect(ics).toContain("SUMMARY:Scan\\, with partner");
  expect(ics).toContain("DESCRIPTION:Question\\nEND:VEVENT");
  expect(ics.match(/\r\nEND:VEVENT/g)).toHaveLength(1);
});

it("folds long Unicode content to 75-byte calendar lines", () => {
  const value = "Hello, little one 💛 ".repeat(20);
  const ics = calendarText([
    {
      id: "event-2",
      title: value,
      date: "2027-01-03",
      time: "09:30",
      location: "",
      notes: "a\rb",
      shared: false,
    },
  ]);
  for (const line of ics.split("\r\n"))
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(ics).toContain("DESCRIPTION:a\\nb");
  expect(ics.replace(/\r\n /g, "")).toContain(value.replace(/,/g, "\\,"));
});
