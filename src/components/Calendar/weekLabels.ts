// Libellés accessibles du sélecteur de semaine, dans la langue du calendrier.
import { DateFormatter, getLocalTimeZone, type CalendarDate } from "@internationalized/date";

/** « du 13 avril 2026 au 19 avril 2026 » : étendue d'une semaine, pour le nom de sa ligne. */
export function formatWeekRange(start: CalendarDate, end: CalendarDate, locale: string): string {
  const formatter = new DateFormatter(locale, { day: "numeric", month: "long", year: "numeric" });
  const tz = getLocalTimeZone();
  return `du ${formatter.format(start.toDate(tz))} au ${formatter.format(end.toDate(tz))}`;
}

/** « lundi 13 avril 2026 » : date d'une cellule de jour. */
export function formatFullDate(date: CalendarDate, locale: string): string {
  return new DateFormatter(locale, { dateStyle: "full" }).format(date.toDate(getLocalTimeZone()));
}
