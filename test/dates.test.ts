import { describe, it, expect } from "vitest";
import {
  isUpcoming,
  filterUpcomingEvents,
  filterPastEvents,
  formatDayBadge,
  formatDisplayDate,
} from "@/lib/dates";

describe("Date Helpers", () => {
  it("determines if a date string is upcoming relative to today", () => {
    // Tomorrow and future years should be upcoming
    expect(isUpcoming("2099-12-31")).toBe(true);
    // Past years should not be upcoming
    expect(isUpcoming("2020-01-01")).toBe(false);
  });

  it("filters a list of events to only upcoming ones", () => {
    const events = [
      { id: "1", event_date: "2099-05-10" },
      { id: "2", event_date: "2020-01-01" },
      { id: "3", event_date: "2099-08-20" },
    ];
    const upcoming = filterUpcomingEvents(events);
    expect(upcoming).toHaveLength(2);
    expect(upcoming.map((e) => e.id)).toEqual(["1", "3"]);

    const past = filterPastEvents(events);
    expect(past).toHaveLength(1);
    expect(past[0].id).toBe("2");
  });

  it("formats day badges accurately", () => {
    const badge = formatDayBadge("2026-12-25");
    expect(badge.day).toBe("25");
    expect(badge.month).toBe("DEC");
  });

  it("formats display dates with readable formatting", () => {
    const display = formatDisplayDate("2026-12-25");
    expect(display).toContain("Dec 25");
  });
});
