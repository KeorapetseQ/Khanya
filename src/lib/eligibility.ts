/**
 * Eligibility engine. Checks a student's LGCSE results against a course's entry requirements,
 * as published by the institution. Everything here is a pure function (easy to unit test).
 */
import { ALMOST_MAX_GAPS, ALMOST_MAX_STEPS, APS_POINTS, GRADE_POINTS, type Grade } from "@/config/grades";
import type { Course, EntryRequirements, Institution, PointScoreLimit, StudentResult, SubjectRequirement } from "./types";

export type Gap =
  | {
      kind: "subject";
      subject: string; // e.g. "Mathematics" or "Biology or Physical Science"
      required: Grade;
      current: Grade | null; // null = student did not take the subject
      steps: number; // grade steps needed
    }
  | { kind: "count"; grade: Grade; required: number; current: number; excluding?: string[]; steps: number }
  | { kind: "subjects"; required: number; current: number; steps: number }
  | { kind: "aps"; max: number; current: number; steps: number }
  | { kind: "points"; max: number; current: number | null; label: string; steps: number };

/** unknown = the institution does not publish requirements, so Khanya can't check. */
export type EligibilityStatus = "eligible" | "almost" | "not" | "unknown";

export interface CourseEvaluation {
  course: Course;
  status: EligibilityStatus;
  gaps: Gap[];
  /** How far above the minimum the student is (used for ranking). */
  surplus: { subjects: number[]; counts: number[]; aps: number | null; points?: number };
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

/** Number of subjects at `grade` or better, leaving out any `excluding` subjects. */
export function countAtLeast(grades: Map<string, Grade>, grade: Grade, excluding: string[] = []): number {
  const skip = new Set(excluding.map(normaliseSubject));
  let n = 0;
  for (const [subject, g] of grades) if (!skip.has(subject) && GRADE_POINTS[g] >= GRADE_POINTS[grade]) n++;
  return n;
}

/** NUL Admission Points Score: sum of the best six subjects on the APS scale (lower is better). */
export function apsScore(grades: Map<string, Grade>, subjects = 6): number | null {
  const pts = [...grades.values()].map((g) => APS_POINTS[g]).sort((a, b) => a - b);
  if (pts.length < subjects) return null;
  return pts.slice(0, subjects).reduce((s, p) => s + p, 0);
}

/**
 * Lowest possible total points (A*=1 … G=8) filling every slot with a different subject the student took.
 * null = at least one slot can't be filled.
 */
export function pointScore(grades: Map<string, Grade>, slots: string[][]): number | null {
  let best: number | null = null;
  const used = new Set<string>();
  const fill = (i: number, total: number) => {
    if (i === slots.length) {
      if (best === null || total < best) best = total;
      return;
    }
    for (const option of slots[i]) {
      const key = normaliseSubject(option);
      const g = grades.get(key);
      if (!g || used.has(key)) continue;
      used.add(key);
      fill(i + 1, total + APS_POINTS[g]);
      used.delete(key);
    }
  };
  fill(0, 0);
  return best;
}

export function evaluateCourse(results: StudentResult[], course: Course): CourseEvaluation {
  const req = course.requirements;
  if (!req) return { course, status: "unknown", gaps: [], surplus: { subjects: [], counts: [], aps: null } };
  return { course, ...checkRequirements(bestGrades(results), req) };
}

export function checkRequirements(grades: Map<string, Grade>, req: EntryRequirements) {
  const gaps: Gap[] = [];
  const subjectSurplus: number[] = [];
  const countSurplus: number[] = [];

  if (grades.size < req.minSubjects) {
    gaps.push({ kind: "subjects", required: req.minSubjects, current: grades.size, steps: req.minSubjects - grades.size });
  }

  for (const r of req.required) {
    const current = bestGradeFor(grades, r.subject);
    const diff = (current ? GRADE_POINTS[current] : -1) - GRADE_POINTS[r.minGrade];
    if (diff >= 0) subjectSurplus.push(diff);
    else
      gaps.push({
        kind: "subject",
        subject: subjectLabel(r),
        required: r.minGrade,
        current,
        steps: current ? -diff : Infinity,
      });
  }

  for (const gc of req.gradeCounts) {
    const have = countAtLeast(grades, gc.grade, gc.excluding);
    if (have >= gc.count) countSurplus.push(have - gc.count);
    else
      gaps.push({
        kind: "count",
        grade: gc.grade,
        required: gc.count,
        current: have,
        ...(gc.excluding?.length ? { excluding: gc.excluding } : {}),
        steps: gc.count - have,
      });
  }

  let apsSurplus: number | null = null;
  if (req.maxAPS !== undefined) {
    const aps = apsScore(grades);
    if (aps === null) {
      // not enough subjects to work out an APS — already reported as a "subjects" gap
    } else if (aps > req.maxAPS) {
      gaps.push({ kind: "aps", max: req.maxAPS, current: aps, steps: aps - req.maxAPS });
    } else {
      apsSurplus = req.maxAPS - aps;
    }
  }

  let pointsSurplus: number | undefined;
  if (req.maxPoints) {
    const p = checkPoints(grades, req.maxPoints);
    if (p.gap) gaps.push(p.gap);
    else pointsSurplus = p.surplus;
  }

  return {
    status: statusFromGaps(gaps),
    gaps,
    surplus: { subjects: subjectSurplus, counts: countSurplus, aps: apsSurplus, ...(pointsSurplus !== undefined ? { points: pointsSurplus } : {}) },
  };
}

function checkPoints(grades: Map<string, Grade>, limit: PointScoreLimit): { gap?: Gap; surplus?: number } {
  const current = pointScore(grades, limit.slots);
  if (current === null) return { gap: { kind: "points", max: limit.max, current: null, label: limit.label, steps: Infinity } };
  if (current > limit.max) return { gap: { kind: "points", max: limit.max, current, label: limit.label, steps: current - limit.max } };
  return { surplus: limit.max - current };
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

function countLabel(gc: { grade: Grade; excluding?: string[] }) {
  const ex = gc.excluding?.length ? ` (not counting ${gc.excluding.join(" or ")})` : "";
  return `subjects at ${gc.grade} or better${ex}`;
}

/** Plain-English description of a gap, e.g. "Mathematics: you have D, you need C or better". */
export function describeGap(gap: Gap): string {
  switch (gap.kind) {
    case "subject":
      return gap.current
        ? `${gap.subject}: you have ${gap.current}, you need ${gap.required} or better`
        : `${gap.subject}: you need ${gap.required} or better (not in your results)`;
    case "count":
      return `You need ${gap.required} ${countLabel(gap)} — you have ${gap.current}`;
    case "subjects":
      return `You need to have written at least ${gap.required} LGCSE subjects — you entered ${gap.current}`;
    case "aps":
      return `Your APS (best six subjects) is ${gap.current} — it must be ${gap.max} or lower`;
    case "points":
      return gap.current === null
        ? `You need results in ${gap.label} to work out the point score (it must be ${gap.max} or lower)`
        : `Your point score in ${gap.label} is ${gap.current} — it must be ${gap.max} or lower`;
  }
}

/** Short plain-English summary of a requirement set (used when no official text is given). */
export function summariseRequirements(req: EntryRequirements): string {
  const parts = [`${req.minSubjects} LGCSE subjects written`];
  for (const s of req.required) parts.push(`${subjectLabel(s)} ${s.minGrade}+`);
  for (const gc of req.gradeCounts) parts.push(`${gc.count} ${countLabel(gc)}`);
  if (req.maxAPS !== undefined) parts.push(`APS ${req.maxAPS} or lower`);
  if (req.maxPoints) parts.push(`point score in ${req.maxPoints.label} ${req.maxPoints.max} or lower`);
  return parts.join(" · ");
}
