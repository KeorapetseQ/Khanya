/**
 * Eligibility engine. Everything here is a pure function: same input, same output,
 * no browser or network access. That makes it easy to unit test.
 */
import {
  ALMOST_MAX_GAPS,
  ALMOST_MAX_STEPS,
  DEFAULT_AGGREGATE_SUBJECTS,
  GRADE_POINTS,
  type Grade,
} from "@/config/grades";
import type { Course, Institution, StudentResult, SubjectRequirement } from "./types";

export type Gap =
  | {
      kind: "subject";
      subject: string; // human label, e.g. "Mathematics" or "Physical Science or Biology"
      required: Grade;
      current: Grade | null; // null = student did not take the subject
      steps: number; // grade steps needed
    }
  | { kind: "passes"; required: number; current: number; grade: Grade; steps: number }
  | { kind: "aggregate"; required: number; current: number; steps: number };

export type EligibilityStatus = "eligible" | "almost" | "not";

export interface CourseEvaluation {
  course: Course;
  status: EligibilityStatus;
  gaps: Gap[];
  /** Grade steps above the minimum for each check that was met (used for ranking). */
  surplus: { subjects: number[]; passes: number; aggregate: number | null };
}

/** Normalise subject names so small spelling differences still match. */
export function normaliseSubject(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ").replace(/&/g, "and");
}

/** Keep only the best grade for each subject (in case a subject is entered twice). */
export function bestGrades(results: StudentResult[]): Map<string, Grade> {
  const map = new Map<string, Grade>();
  for (const r of results) {
    if (!r.subject) continue;
    const key = normaliseSubject(r.subject);
    const existing = map.get(key);
    if (!existing || GRADE_POINTS[r.grade] > GRADE_POINTS[existing]) map.set(key, r.grade);
  }
  return map;
}

export function subjectLabel(req: SubjectRequirement): string {
  return Array.isArray(req.subject) ? req.subject.join(" or ") : req.subject;
}

/** Best grade the student has among the subject alternatives in a requirement. */
export function bestGradeFor(grades: Map<string, Grade>, subject: string | string[]): Grade | null {
  const options = Array.isArray(subject) ? subject : [subject];
  let best: Grade | null = null;
  for (const option of options) {
    const g = grades.get(normaliseSubject(option));
    if (g && (best === null || GRADE_POINTS[g] > GRADE_POINTS[best])) best = g;
  }
  return best;
}

export function countPasses(grades: Map<string, Grade>, passGrade: Grade): number {
  let n = 0;
  for (const g of grades.values()) if (GRADE_POINTS[g] >= GRADE_POINTS[passGrade]) n++;
  return n;
}

export function aggregatePoints(grades: Map<string, Grade>, bestN = DEFAULT_AGGREGATE_SUBJECTS): number {
  return [...grades.values()]
    .map((g) => GRADE_POINTS[g])
    .sort((a, b) => b - a)
    .slice(0, bestN)
    .reduce((sum, p) => sum + p, 0);
}

export function evaluateCourse(results: StudentResult[], course: Course): CourseEvaluation {
  const grades = bestGrades(results);
  const req = course.requirements;
  const gaps: Gap[] = [];
  const subjectSurplus: number[] = [];

  for (const r of req.required) {
    const current = bestGradeFor(grades, r.subject);
    const diff = (current ? GRADE_POINTS[current] : -1) - GRADE_POINTS[r.minGrade];
    if (diff >= 0) {
      subjectSurplus.push(diff);
    } else {
      gaps.push({
        kind: "subject",
        subject: subjectLabel(r),
        required: r.minGrade,
        current,
        steps: current ? -diff : Infinity,
      });
    }
  }

  const passes = countPasses(grades, req.passGrade);
  if (passes < req.minPasses) {
    gaps.push({
      kind: "passes",
      required: req.minPasses,
      current: passes,
      grade: req.passGrade,
      steps: req.minPasses - passes,
    });
  }

  let aggregateSurplus: number | null = null;
  if (req.minAggregatePoints !== undefined) {
    const total = aggregatePoints(grades, req.aggregateSubjects ?? DEFAULT_AGGREGATE_SUBJECTS);
    if (total < req.minAggregatePoints) {
      gaps.push({ kind: "aggregate", required: req.minAggregatePoints, current: total, steps: req.minAggregatePoints - total });
    } else {
      aggregateSurplus = total - req.minAggregatePoints;
    }
  }

  return {
    course,
    status: statusFromGaps(gaps),
    gaps,
    surplus: { subjects: subjectSurplus, passes: Math.max(0, passes - req.minPasses), aggregate: aggregateSurplus },
  };
}

export function statusFromGaps(gaps: Gap[]): EligibilityStatus {
  if (gaps.length === 0) return "eligible";
  const totalSteps = gaps.reduce((sum, g) => sum + g.steps, 0);
  if (gaps.length <= ALMOST_MAX_GAPS && totalSteps <= ALMOST_MAX_STEPS) return "almost";
  return "not";
}

export function evaluateAll(results: StudentResult[], courses: Course[]): CourseEvaluation[] {
  return courses.map((c) => evaluateCourse(results, c));
}

/** Every course the student meets the requirements for. */
export function eligibleCourses(results: StudentResult[], courses: Course[]): CourseEvaluation[] {
  return evaluateAll(results, courses).filter((e) => e.status === "eligible");
}

export function almostEligibleCourses(results: StudentResult[], courses: Course[]): CourseEvaluation[] {
  return evaluateAll(results, courses).filter((e) => e.status === "almost");
}

export interface InstitutionGroup<T extends { course: Course }> {
  institution: Institution;
  items: T[];
}

/** Group evaluations by institution, in the same order as the `institutions` list. */
export function groupByInstitution<T extends { course: Course }>(
  items: T[],
  institutions: Institution[],
): InstitutionGroup<T>[] {
  return institutions
    .map((institution) => ({
      institution,
      items: items.filter((i) => i.course.institutionId === institution.id),
    }))
    .filter((g) => g.items.length > 0);
}

/** Plain-English description of a gap, e.g. "Mathematics: you have D, need C". */
export function describeGap(gap: Gap): string {
  switch (gap.kind) {
    case "subject":
      return gap.current
        ? `${gap.subject}: you have ${gap.current}, you need ${gap.required} or better`
        : `${gap.subject}: you need ${gap.required} or better (not in your results)`;
    case "passes":
      return `You need ${gap.required} subjects at ${gap.grade} or better (you have ${gap.current})`;
    case "aggregate":
      return `You need ${gap.required} aggregate points (you have ${gap.current})`;
  }
}
