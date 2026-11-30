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

export function getDayOfMonth(dateStr: string): string {
  if (!dateStr) return "--";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const day = parts[2].replace(/^0+/, "");
    return day || "01";
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? "--" : d.getDate().toString();
}

export function getMonthAbbr(dateStr: string): string {
  if (!dateStr) return "---";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const monthIndex = parseInt(parts[1], 10) - 1;
    return MONTHS[monthIndex] || "---";
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? "---" : MONTHS[d.getMonth()] || "---";
}

export function formatDayBadge(dateStr: string): { day: string; month: string } {
  return {
    day: getDayOfMonth(dateStr),
    month: getMonthAbbr(dateStr),
  };
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts.map((v) => parseInt(v, 10));
    if (year && month && day) {
      const d = new Date(year, month - 1, day);
      const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
      const monthName = d.toLocaleDateString("en-US", { month: "short" });
      return `${weekday}, ${monthName} ${day}`;
    }
  }
  return dateStr;
}

export function formatEventDateDisplay(dateStr: string, timeStr?: string): string {
  const base = formatDisplayDate(dateStr);
  return timeStr ? `${base} • ${timeStr}` : base;
}
