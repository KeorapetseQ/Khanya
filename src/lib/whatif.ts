/**
 * "What if" simulator: compares a student's real results with changed results.
 * Pure functions so they are easy to test.
 */
import { GRADES, type Grade } from "@/config/grades";
import { matchBursaries, type BursaryMatch } from "./bursaries";
import { normaliseSubject } from "./eligibility";
import { computeMatches } from "./matches";
import type { RankedCourse } from "./ranking";
import type { Scholarship, StudentProfile, StudentResult } from "./types";

/** One grade better (A* stays A*). */
export function nextGrade(grade: Grade): Grade | null {
  const i = GRADES.indexOf(grade);
  return i > 0 ? GRADES[i - 1] : null;
}

/** Replace (or add) subjects with new grades. Subjects not mentioned keep their grade. */
export function applyChanges(results: StudentResult[], changes: Record<string, Grade>): StudentResult[] {
  const out = results.map((r) => {
    const key = Object.keys(changes).find((k) => normaliseSubject(k) === normaliseSubject(r.subject));
    return key ? { subject: r.subject, grade: changes[key] } : r;
  });
  for (const [subject, grade] of Object.entries(changes)) {
    if (!out.some((r) => normaliseSubject(r.subject) === normaliseSubject(subject))) out.push({ subject, grade });
  }
  return out;
}

export interface WhatIfResult {
  before: { courses: number; bursaries: number };
  after: { courses: number; bursaries: number };
  unlockedCourses: RankedCourse[];
  lostCourses: RankedCourse[];
  unlockedBursaries: BursaryMatch[];
}

function likelyIds(matches: BursaryMatch[]) {
  return new Set(matches.filter((m) => m.status === "likely").map((m) => m.scholarship.id));
}

export function compare(before: StudentProfile, after: StudentProfile, scholarships: Scholarship[]): WhatIfResult {
  const b = computeMatches(before);
  const a = computeMatches(after);
  const bIds = new Set(b.ranked.map((r) => r.course.id));
  const aIds = new Set(a.ranked.map((r) => r.course.id));
  const bBurs = matchBursaries(before, scholarships, b.ranked.length);
  const aBurs = matchBursaries(after, scholarships, a.ranked.length);
  const bLikely = likelyIds(bBurs);
  const aLikely = likelyIds(aBurs);
  return {
    before: { courses: b.ranked.length, bursaries: bLikely.size },
    after: { courses: a.ranked.length, bursaries: aLikely.size },
    unlockedCourses: a.ranked.filter((r) => !bIds.has(r.course.id)),
    lostCourses: b.ranked.filter((r) => !aIds.has(r.course.id)),
    unlockedBursaries: aBurs.filter((m) => m.status === "likely" && !bLikely.has(m.scholarship.id)),
  };
}

export interface Improvement {
  subject: string;
  from: Grade;
  to: Grade;
  unlockedCourses: RankedCourse[];
  unlockedBursaries: BursaryMatch[];
}

/**
 * For each subject, what happens if the student improves it by ONE grade (e.g. by rewriting)?
 * Returns the changes that unlock something, best first.
 */
export function bestImprovements(profile: StudentProfile, scholarships: Scholarship[], limit = 5): Improvement[] {
  const options: Improvement[] = [];
  for (const r of profile.results) {
    const to = nextGrade(r.grade);
    if (!to) continue;
    const after = { ...profile, results: applyChanges(profile.results, { [r.subject]: to }) };
    const res = compare(profile, after, scholarships);
    if (res.unlockedCourses.length > 0 || res.unlockedBursaries.length > 0) {
      options.push({
        subject: r.subject,
        from: r.grade,
        to,
        unlockedCourses: res.unlockedCourses,
        unlockedBursaries: res.unlockedBursaries,
      });
    }
  }
  return options
    .sort(
      (a, b) =>
        b.unlockedCourses.length + 2 * b.unlockedBursaries.length - (a.unlockedCourses.length + 2 * a.unlockedBursaries.length) ||
        a.subject.localeCompare(b.subject),
    )
    .slice(0, limit);
}
