/**
 * Pure functions for date formatting and filtering
 */

export function isUpcoming(dateStr: string): boolean {
  if (!dateStr) return false;
  // Compare by local or UTC date string YYYY-MM-DD
  const today = new Date().toISOString().split("T")[0];
  return dateStr >= today;
}

export function filterUpcomingEvents<T extends { event_date: string }>(events: T[]): T[] {
  return events.filter((e) => isUpcoming(e.event_date));
}

export function filterPastEvents<T extends { event_date: string }>(events: T[]): T[] {
  return events.filter((e) => !isUpcoming(e.event_date));
}

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

export function formatDayBadge(dateStr: string): { day: string; month: string } {
  if (!dateStr) return { day: "--", month: "---" };
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const day = parts[2].replace(/^0+/, "");
    const monthIndex = parseInt(parts[1], 10) - 1;
    const month = MONTHS[monthIndex] || "---";
    return { day: day || "01", month };
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { day: "--", month: "---" };
  return {
    day: d.getDate().toString(),
    month: MONTHS[d.getMonth()] || "---",
  };
}

export function formatEventDateDisplay(dateStr: string, timeStr?: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map((v) => parseInt(v, 10));
  if (!year || !month || !day) return dateStr;
  const d = new Date(year, month - 1, day);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  const monthName = d.toLocaleDateString("en-US", { month: "short" });
  const base = `${weekday}, ${monthName} ${day}`;
  return timeStr ? `${base} • ${timeStr}` : base;
}
