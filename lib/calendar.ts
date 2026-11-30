/**
 * Utility to generate and download iCalendar (.ics) files for events
 */

export interface CalendarEventData {
  title: string;
  description: string;
  venue: string;
  dateStr: string; // YYYY-MM-DD
  timeStr: string;
}

export function generateIcsFile(event: CalendarEventData): void {
  const cleanTitle = event.title.replace(/[,;]/g, " ");
  const cleanVenue = event.venue.replace(/[,;]/g, " ");
  const cleanDescription = (event.description || "").replace(/[\r\n]+/g, "\\n");

  // Format date: YYYYMMDD
  const dateFormatted = event.dateStr.replace(/-/g, "");

  // Create simple all-day or dated event
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Event Seeker Campus//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:eventseeker-${Date.now()}@campus.eventseeker.edu`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:.]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${dateFormatted}`,
    `DTEND;VALUE=DATE:${dateFormatted}`,
    `SUMMARY:${cleanTitle}`,
    `DESCRIPTION:${cleanDescription}`,
    `LOCATION:${cleanVenue}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${cleanTitle.toLowerCase().replace(/\s+/g, "-")}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
