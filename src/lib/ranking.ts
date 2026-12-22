/**
 * Ranking: scores eligible courses from 0 to 100 so the best matches come first.
 *
 * score = exceed      (how far above the minimum requirements the student is)
 *       + keySubjects (how strong the student is in the course's key subjects)
 *       + interests   (match with the student's stated interests, if any)
 *       + level       (degree > diploma > certificate, so strong students see degrees first)
 */
import { GRADE_POINTS, LEVEL_SCORE, RANKING_WEIGHTS, TOP_N } from "@/config/grades";
import { bestGradeFor, bestGrades, type CourseEvaluation } from "./eligibility";
import type { Interest, StudentResult } from "./types";

export interface ScoreBreakdown {
  exceed: number; // 0..1
  keySubjects: number; // 0..1
  interests: number | null; // 0..1, null when the student gave no interests
  level: number; // 0..1, from the qualification level
}

export interface RankedCourse extends CourseEvaluation {
  score: number; // 0..100
  breakdown: ScoreBreakdown;
}

const MAX_POINTS = Math.max(...Object.values(GRADE_POINTS));

/** 0..1: average of how far each requirement is exceeded (3 grade steps above = full marks). */
export function exceedScore(evaluation: CourseEvaluation): number {
  const parts: number[] = evaluation.surplus.subjects.map((s) => Math.min(1, s / 3));
  for (const c of evaluation.surplus.counts) parts.push(Math.min(1, c / 3));
  if (evaluation.surplus.aps !== null) parts.push(Math.min(1, evaluation.surplus.aps / 8));
  if (evaluation.surplus.points !== undefined) parts.push(Math.min(1, evaluation.surplus.points / 3));
  if (parts.length === 0) return 0;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

/** 0..1: average grade in the course's key subjects (missing subject = 0). */
export function keySubjectScore(results: StudentResult[], evaluation: CourseEvaluation): number {
  const grades = bestGrades(results);
  const keys = evaluation.course.keySubjects.length
    ? evaluation.course.keySubjects.map((k) => k.split("|"))
    : (evaluation.course.requirements?.required ?? []).map((r) => (Array.isArray(r.subject) ? r.subject : [r.subject]));
  if (keys.length === 0) return 0.5;
  const total = keys.reduce((sum, options) => {
    const g = bestGradeFor(grades, options);
    return sum + (g ? GRADE_POINTS[g] / MAX_POINTS : 0);
  }, 0);
  return total / keys.length;
}

/** 0..1: share of the course's interest tags that match the student, or null if no interests. */
export function interestScore(interests: Interest[], evaluation: CourseEvaluation): number | null {
  if (interests.length === 0) return null;
  const matches = evaluation.course.interests.filter((i) => interests.includes(i)).length;
  if (matches === 0) return 0;
  // One match is already a strong signal; more matches add a little.
  return Math.min(1, 0.75 + 0.25 * (matches - 1));
}

export function scoreCourse(
  results: StudentResult[],
  interests: Interest[],
  evaluation: CourseEvaluation,
): RankedCourse {
  const breakdown: ScoreBreakdown = {
    exceed: exceedScore(evaluation),
    keySubjects: keySubjectScore(results, evaluation),
    interests: interestScore(interests, evaluation),
    level: LEVEL_SCORE[evaluation.course.qualification],
  };
  const w = RANKING_WEIGHTS;
  const base = w.exceed * breakdown.exceed + w.keySubjects * breakdown.keySubjects + w.level * breakdown.level;
  const score =
    breakdown.interests === null
      ? base / (w.exceed + w.keySubjects + w.level) // no interests given: re-balance the other parts
      : base + w.interests * breakdown.interests;
  return { ...evaluation, score: Math.round(score * 1000) / 10, breakdown };
}

/** Rank evaluations from best to worst. Ties are broken by course name for stable output. */
export function rankCourses(
  results: StudentResult[],
  interests: Interest[],
  evaluations: CourseEvaluation[],
): RankedCourse[] {
  return evaluations
    .map((e) => scoreCourse(results, interests, e))
    .sort((a, b) => b.score - a.score || a.course.name.localeCompare(b.course.name));
}

export function topCourses(ranked: RankedCourse[], n = TOP_N): RankedCourse[] {
  return ranked.slice(0, n);
}

/** Short reasons shown on a match card. */
export function matchReasons(r: RankedCourse): string[] {
  const reasons: string[] = [];
  if (r.breakdown.exceed >= 0.5) reasons.push("You are well above the minimum requirements");
  else if (r.breakdown.exceed > 0) reasons.push("You meet the requirements with room to spare");
  else reasons.push("You meet the minimum requirements");
  if (r.breakdown.keySubjects >= 0.75) reasons.push("Strong grades in the key subjects");
  if (r.breakdown.interests !== null && r.breakdown.interests > 0) reasons.push("Matches your interests");
  return reasons;
}
