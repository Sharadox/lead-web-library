/**
 * A moment written for a reader, in the company's time zone ("4 Jan 2027, 10:00").
 *
 * @example
 * formatLeadTime(new Date("2027-01-04T10:00Z"), "en", "Europe/Lisbon"); // "4 Jan 2027, 10:00"
 */
export function formatLeadTime(moment: Date, locale: "en" | "pt", timeZone: string): string {
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-PT" : "en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(moment);
}

/**
 * The next day at `time` in the company's time zone, as a date and time field holds it (`yyyy-mm-ddThh:mm`): what a
 * new follow-up starts at.
 *
 * @example
 * nextDayAt(new Date("2027-01-04T23:30Z"), "Europe/Lisbon", "10:00"); // "2027-01-06T10:00"
 */
export function nextDayAt(now: Date, timeZone: string, time: string): string {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const tomorrow = new Date(Date.parse(today) + 86_400_000).toISOString().slice(0, 10);
  return `${tomorrow}T${time}`;
}
