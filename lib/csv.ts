/**
 * Pure functions for CSV generation
 */

export interface RegistrationCSVRow {
  registration_id: string;
  student_name: string;
  student_email: string;
  registered_at: string;
}

export function exportRegistrationsToCSV(rows: RegistrationCSVRow[]): string {
  const headers = ["Registration ID", "Student Name", "Student Email", "Registered At"];
  
  const escapeCSV = (str: string) => {
    if (!str) return '""';
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const csvLines = [
    headers.join(","),
    ...rows.map((row) =>
      [
        escapeCSV(row.registration_id),
        escapeCSV(row.student_name),
        escapeCSV(row.student_email),
        escapeCSV(row.registered_at),
      ].join(",")
    ),
  ];

  return csvLines.join("\r\n");
}
