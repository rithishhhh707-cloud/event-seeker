import { describe, it, expect } from "vitest";
import { eventFormSchema } from "@/lib/validators";

describe("Event Form Validator", () => {
  const validEvent = {
    title: "PulseBuild Hackathon 2026",
    description: "Annual university 36h hackathon with mentors and prizes.",
    category: "Hackathon",
    event_date: "2026-12-15",
    start_time: "10:00 AM EST",
    venue: "Turing Lab Hall A",
    total_seats: 50,
    image_url: null,
  };

  it("validates a complete, valid event", () => {
    const result = eventFormSchema.safeParse(validEvent);
    expect(result.success).toBe(true);
  });

  it("rejects an event with missing title", () => {
    const invalid = { ...validEvent, title: "" };
    const result = eventFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorMsg = result.error.errors[0]?.message;
      expect(errorMsg).toMatch(/Title must be at least/i);
    }
  });

  it("rejects negative total seats", () => {
    const invalid = { ...validEvent, total_seats: -10 };
    const result = eventFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errorMsg = result.error.errors[0]?.message;
      expect(errorMsg).toMatch(/Total seats must be at least 1/i);
    }
  });

  it("rejects zero total seats", () => {
    const invalid = { ...validEvent, total_seats: 0 };
    const result = eventFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});
