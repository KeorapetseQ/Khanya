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

/**
 * NUL Admission Points Score (APS) scale, from the NUL Undergraduate Prospectus 2024/2025 (section 1.12.2).
 * APS = sum over the best six subjects. LOWER is better (e.g. "APS not exceeding 26").
 * U is not on NUL's table; it is given 9 so it never helps.
 */
export const APS_POINTS: Record<Grade, number> = {
  "A*": 1,
  A: 2,
  B: 3,
  C: 4,
  D: 5,
  E: 6,
  F: 7,
  G: 8,
  U: 9,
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
  exceed: 0.25, // how far above the minimum requirements the student is
  keySubjects: 0.3, // how strong the student is in the course's key subjects
  interests: 0.25, // how well the course matches the student's stated interests
  level: 0.2, // level of qualification: a strong student should see degrees before certificates
};

/** Score (0..1) for each qualification level, used by the "level" part of the ranking. */
export const LEVEL_SCORE = { Degree: 1, Diploma: 0.6, Certificate: 0.3 } as const;

export const TOP_N = 5;

export function gradePoints(grade: Grade | null | undefined): number {
  return grade ? GRADE_POINTS[grade] : 0;
}

export function isGrade(value: unknown): value is Grade {
  return typeof value === "string" && (GRADES as readonly string[]).includes(value);
}
