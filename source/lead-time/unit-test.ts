import { expect, test } from "vitest";
import { formatLeadTime, nextDayAt } from "@sharadox/lead-web-library/lead-time";

test("writes a moment in the company's time zone and the reader's language", () => {
  expect(formatLeadTime(new Date("2027-07-05T09:00:00Z"), "en", "Europe/Lisbon")).toBe("5 Jul 2027, 10:00");
  expect(formatLeadTime(new Date("2027-07-05T09:00:00Z"), "pt", "Europe/Lisbon")).toBe("05/07/2027, 10:00");
});

test("the next day there, at a time", () => {
  expect(nextDayAt(new Date("2027-01-04T23:30:00Z"), "Europe/Lisbon", "10:00")).toBe("2027-01-05T10:00");
  expect(nextDayAt(new Date("2027-07-04T23:30:00Z"), "Europe/Lisbon", "10:00")).toBe("2027-07-06T10:00");
  expect(nextDayAt(new Date("2027-12-31T12:00:00Z"), "Europe/Lisbon", "09:30")).toBe("2028-01-01T09:30");
});
