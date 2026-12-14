/**
 * Bursary matching: checks a student's results against each bursary's rules.
 * Pure functions (no browser access) so they are easy to test.
 *
 * Khanya can only check grades and interests. Things like age, citizenship and financial need
 * are listed as "also needed" for the student to confirm.
 */
import { GRADE_PERCENT, GRADE_POINTS, type Grade } from "@/config/grades";
import { interestLabel } from "./interests";
import type { Scholarship, StudentProfile } from "./types";

export type BursaryMatchStatus = "likely" | "possible" | "notYet" | "notThisRoute" | "paused";

export interface BursaryMatch {
  scholarship: Scholarship;
  status: BursaryMatchStatus;
  /** Requirements the student meets, in plain words */
  met: string[];
  /** Grade requirements the student does not meet yet */
  missing: string[];
  /** Conditions Khanya cannot check */
  alsoNeeded: string[];
}

export const STATUS_ORDER: Record<BursaryMatchStatus, number> = {
  likely: 0,
  possible: 1,
  notYet: 2,
  notThisRoute: 3,
  paused: 4,
};

/** Estimated average % across all entered subjects (see GRADE_PERCENT). */
export function averagePercent(profile: StudentProfile): number {
  if (profile.results.length === 0) return 0;
  const total = profile.results.reduce((sum, r) => sum + GRADE_PERCENT[r.grade], 0);
  return Math.round(total / profile.results.length);
}

export function countAtOrAbove(profile: StudentProfile, grade: Grade): number {
  return profile.results.filter((r) => GRADE_POINTS[r.grade] >= GRADE_POINTS[grade]).length;
}

/**
 * @param eligibleCourseCount how many courses the student qualifies for (from the eligibility engine)
 */
export function matchBursary(profile: StudentProfile, scholarship: Scholarship, eligibleCourseCount: number): BursaryMatch {
  const c = scholarship.criteria ?? {};
  const met: string[] = [];
  const missing: string[] = [];
  const alsoNeeded: string[] = [];
  const base = { scholarship, met, missing, alsoNeeded };

  if (scholarship.status === "paused") return { ...base, status: "paused" };
  if (c.lgcseNotEnough) return { ...base, status: "notThisRoute", missing: [c.lgcseNotEnough] };

  let gradeRuleChecked = false;

  if (c.minAveragePercent !== undefined) {
    gradeRuleChecked = true;
    const avg = averagePercent(profile);
    if (avg >= c.minAveragePercent) met.push(`Your average is about ${avg}% (needs ${c.minAveragePercent}%)`);
    else missing.push(`Your average is about ${avg}% — it needs to be ${c.minAveragePercent}% or more`);
  }

  if (c.minGradeCount) {
    gradeRuleChecked = true;
    const { grade, count } = c.minGradeCount;
    const have = countAtOrAbove(profile, grade);
    const label = grade === "A" ? "As (or A*)" : `${grade}s or better`;
    if (have >= count) met.push(`You have ${have} ${label} (needs ${count})`);
    else missing.push(`You have ${have} ${label} — it needs ${count}`);
  }

  if (c.requiresCourseMatch) {
    gradeRuleChecked = true;
    if (eligibleCourseCount > 0)
      met.push(`You qualify for ${eligibleCourseCount} ${eligibleCourseCount === 1 ? "course" : "courses"} it can fund`);
    else missing.push("You first need to qualify for a course at a sponsored institution");
  }

  if (c.fields && c.fields.length > 0) {
    const overlap = c.fields.filter((f) => profile.interests.includes(f));
    if (overlap.length > 0) met.push(`Matches your interest in ${overlap.map(interestLabel).join(", ")}`);
    else alsoNeeded.push(`Only for ${c.fieldsLabel ?? c.fields.map(interestLabel).join(", ")} studies`);
  }

  if (c.maxAge !== undefined) alsoNeeded.push(`Aged ${c.maxAge} or under`);
  if (c.needBased) alsoNeeded.push("Must show financial need");
  if (c.otherConditions) alsoNeeded.push(...c.otherConditions);

  const status: BursaryMatchStatus = missing.length > 0 ? "notYet" : gradeRuleChecked ? "likely" : "possible";
  return { ...base, status };
}

export function matchBursaries(
  profile: StudentProfile,
  scholarships: Scholarship[],
  eligibleCourseCount: number,
): BursaryMatch[] {
  return scholarships
    .map((s) => matchBursary(profile, s, eligibleCourseCount))
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.scholarship.name.localeCompare(b.scholarship.name));
}

export const STATUS_LABEL: Record<BursaryMatchStatus, string> = {
  likely: "Your grades meet the requirements",
  possible: "You may be able to apply",
  notYet: "Not yet — grades needed",
  notThisRoute: "Needs more than LGCSE",
  paused: "Paused this year",
};
