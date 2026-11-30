import { describe, it, expect } from "vitest";
import {
  calculateAvailableSeats,
  canAdjustTotalSeats,
  getSeatStatus,
  getSeatPercentage,
} from "@/lib/seats";

describe("Seat Helpers", () => {
  it("calculates available seats as total - registered", () => {
    expect(calculateAvailableSeats(50, 10)).toBe(40);
    expect(calculateAvailableSeats(100, 0)).toBe(100);
    expect(calculateAvailableSeats(20, 20)).toBe(0);
  });

  it("throws an error when total seats is below registered count", () => {
    expect(() => calculateAvailableSeats(5, 10)).toThrow(
      "Total seats cannot be less than registered count"
    );
  });

  it("canAdjustTotalSeats verifies boundary conditions", () => {
    expect(canAdjustTotalSeats(15, 10)).toBe(true);
    expect(canAdjustTotalSeats(10, 10)).toBe(true);
    expect(canAdjustTotalSeats(9, 10)).toBe(false);
    expect(canAdjustTotalSeats(-1, 0)).toBe(false);
  });

  it("getSeatStatus returns correct status", () => {
    expect(getSeatStatus(0)).toBe("sold_out");
    expect(getSeatStatus(-1)).toBe("sold_out");
    expect(getSeatStatus(5)).toBe("urgent");
    expect(getSeatStatus(9)).toBe("urgent");
    expect(getSeatStatus(10)).toBe("available");
    expect(getSeatStatus(50)).toBe("available");
  });

  it("getSeatPercentage calculates booked occupancy correctly", () => {
    expect(getSeatPercentage(50, 100)).toBe(50);
    expect(getSeatPercentage(0, 50)).toBe(100);
    expect(getSeatPercentage(50, 50)).toBe(0);
  });
});
