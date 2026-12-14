/**
 * LGCSE grading configuration.
 *
 * Change the numbers here to adjust how grades are scored everywhere in the app
 * (eligibility checks, aggregates and ranking all read from this file).
 */

export const GRADES = ["A*", "A", "B", "C", "D", "E", "F", "G", "U"] as const;

export type Grade = (typeof GRADES)[number];

/** Points for each grade. Higher is better. */
export const GRADE_POINTS: Record<Grade, number> = {
  "A*": 8,
  A: 7,
  B: 6,
  C: 5,
  D: 4,
  E: 3,
  F: 2,
  G: 1,
  U: 0,
};

/**
 * Approximate percentage for each grade (the lower end of the usual mark band).
 * Used only to estimate an "average %" for bursaries that ask for one (e.g. "70% average").
 */
export const GRADE_PERCENT: Record<Grade, number> = {
  "A*": 90,
  A: 80,
  B: 70,
  C: 60,
  D: 50,
  E: 40,
  F: 30,
  G: 20,
  U: 0,
};

/** A "credit" in LGCSE is usually a grade C or better. */
export const CREDIT_GRADE: Grade = "C";

/** Default number of best subjects counted for an aggregate. */
export const DEFAULT_AGGREGATE_SUBJECTS = 6;

/**
 * "Almost eligible" rules: a course is almost eligible when the student misses
 * the requirements by at most this many grade steps in total (e.g. D -> C is 1 step),
 * and no more than ALMOST_MAX_GAPS separate requirements are missed.
 */
export const ALMOST_MAX_STEPS = 2;
export const ALMOST_MAX_GAPS = 2;

/** Ranking weights (they are re-balanced automatically when no interests are given). */
export const RANKING_WEIGHTS = {
  exceed: 0.4, // how far above the minimum requirements the student is
  keySubjects: 0.35, // how strong the student is in the course's key subjects
  interests: 0.25, // how well the course matches the student's stated interests
};

export const TOP_N = 5;

export function gradePoints(grade: Grade | null | undefined): number {
  return grade ? GRADE_POINTS[grade] : 0;
}

export function isGrade(value: unknown): value is Grade {
  return typeof value === "string" && (GRADES as readonly string[]).includes(value);
}
