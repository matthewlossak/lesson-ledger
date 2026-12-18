// Hourly rates in AUD, keyed by tier and number of students in the session.
// These are constants — never stored in the database.

export type RateTier = "REGULAR" | "SENIOR";

export const RATES: Record<RateTier, { 1: number; 2: number; 3: number }> = {
  REGULAR: {
    1: 55,  // 1 student, regular
    2: 70,  // 2 students, regular (total for the session)
    3: 90,  // 3-4 students, regular (total for the session)
  },
  SENIOR: {
    1: 80,   // 1 student, senior
    2: 90,   // 2 students, senior (total for the session)
    3: 120,  // 3-4 students, senior (total for the session)
  },
};

/** Returns the hourly rate for a given tier and student count. */
export function getRate(tier: RateTier, studentCount: number): number {
  const tierRates = RATES[tier];
  if (studentCount <= 1) return tierRates[1];
  if (studentCount === 2) return tierRates[2];
  return tierRates[3]; // 3+
}

type RatedStudent = { id: number; defaultRateTier: RateTier; customRate: number | null };

/** Groups that include a custom-rate student have no default rate to fill in. */
export function needsManualRate(students: RatedStudent[], selectedIds: number[]): boolean {
  return selectedIds.length > 1 &&
    students.some(s => selectedIds.includes(s.id) && s.customRate !== null);
}

/** The rate a session starts with, as a form value ("" when it must be typed in). */
export function defaultSessionRate(students: RatedStudent[], selectedIds: number[]): string {
  if (selectedIds.length === 0 || needsManualRate(students, selectedIds)) return "";
  const selected = students.filter(s => selectedIds.includes(s.id));
  if (selected.length === 1 && selected[0].customRate !== null) return String(selected[0].customRate);
  const tier = selected.some(s => s.defaultRateTier === "SENIOR") ? "SENIOR" : "REGULAR";
  return String(getRate(tier, selectedIds.length));
}

/** e.g. "Senior", "Regular", or "$100/hr" for a custom rate. */
export function rateLabel(student: Omit<RatedStudent, "id">): string {
  if (student.customRate !== null) return `$${student.customRate}/hr`;
  return student.defaultRateTier === "SENIOR" ? "Senior" : "Regular";
}
