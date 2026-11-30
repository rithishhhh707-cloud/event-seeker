import { describe, it, expect } from "vitest";
import { exportRegistrationsToCSV, RegistrationCSVRow } from "@/lib/csv";

describe("CSV Export Helper", () => {
  it("formats rows with proper headers and escaping", () => {
    const rows: RegistrationCSVRow[] = [
      {
        registration_id: "reg-1234",
        student_name: "Jane Doe",
        student_email: "jane@test.com",
        registered_at: "Nov 30, 2026, 10:00 AM",
      },
      {
        registration_id: "reg-5678",
        student_name: 'John "Hacker" Smith',
        student_email: "john@test.com",
        registered_at: "Nov 30, 2026, 11:30 AM",
      },
    ];

    const csv = exportRegistrationsToCSV(rows);
    expect(csv).toContain("Registration ID,Student Name,Student Email,Registered At");
    expect(csv).toContain('"reg-1234","Jane Doe","jane@test.com","Nov 30, 2026, 10:00 AM"');
    // Quotes inside values are escaped with double quotes
    expect(csv).toContain('"John ""Hacker"" Smith"');
  });

  it("handles empty lists gracefully", () => {
    const csv = exportRegistrationsToCSV([]);
    expect(csv).toBe("Registration ID,Student Name,Student Email,Registered At");
  });
});
