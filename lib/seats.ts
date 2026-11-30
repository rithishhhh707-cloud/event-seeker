/**
 * Pure functions for seat capacity and status calculation
 */

export function calculateAvailableSeats(totalSeats: number, registeredCount: number): number {
  if (totalSeats < registeredCount) {
    throw new Error("Total seats cannot be less than registered count");
  }
  return totalSeats - registeredCount;
}

export function canAdjustTotalSeats(newTotal: number, registeredCount: number): boolean {
  return newTotal >= registeredCount && newTotal >= 0;
}

export type SeatStatus = "sold_out" | "urgent" | "available";

export function getSeatStatus(availableSeats: number): SeatStatus {
  if (availableSeats <= 0) return "sold_out";
  if (availableSeats < 10) return "urgent";
  return "available";
}

export function getSeatPercentage(availableSeats: number, totalSeats: number): number {
  if (totalSeats <= 0) return 100;
  const booked = Math.max(0, totalSeats - availableSeats);
  return Math.min(100, Math.round((booked / totalSeats) * 100));
}
