import { courses } from "@data/courses";
import { evaluateAll, type CourseEvaluation } from "./eligibility";
import { rankCourses, type RankedCourse } from "./ranking";
import type { StudentProfile } from "./types";

export interface Matches {
  ranked: RankedCourse[]; // all eligible courses, best first
  almost: CourseEvaluation[]; // almost eligible, smallest gap first
}

/** Run the eligibility engine and ranking over all seed courses. */
export function computeMatches(profile: StudentProfile): Matches {
  const evaluations = evaluateAll(profile.results, courses);
  const eligible = evaluations.filter((e) => e.status === "eligible");
  const almost = evaluations
    .filter((e) => e.status === "almost")
    .sort((a, b) => totalSteps(a) - totalSteps(b) || a.course.name.localeCompare(b.course.name));
  return { ranked: rankCourses(profile.results, profile.interests, eligible), almost };
}

function totalSteps(e: CourseEvaluation): number {
  return e.gaps.reduce((s, g) => s + g.steps, 0);
}
