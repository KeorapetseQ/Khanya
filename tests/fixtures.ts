import type { Course, Institution, StudentResult } from "@/lib/types";
import type { Grade } from "@/config/grades";

export function results(map: Record<string, Grade>): StudentResult[] {
  return Object.entries(map).map(([subject, grade]) => ({ subject, grade }));
}

export function makeCourse(overrides: Partial<Course> & Pick<Course, "id">): Course {
  return {
    institutionId: "uni-a",
    name: overrides.id,
    faculty: "Science",
    durationYears: 4,
    qualification: "Degree",
    requirements: { minPasses: 5, passGrade: "C", required: [] },
    keySubjects: [],
    interests: [],
    verify: false,
    ...overrides,
  };
}

export function makeInstitution(id: string): Institution {
  return {
    id,
    name: `Institution ${id}`,
    shortName: id,
    type: "University",
    location: "Maseru",
    website: "",
    contacts: {},
    applicationDates: { note: "" },
    fees: { summary: "" },
    description: "",
    verify: false,
  };
}

/** A typical strong science student. */
export const scienceStudent = results({
  "English Language": "B",
  Mathematics: "A",
  "Physical Science": "A",
  Biology: "B",
  Sesotho: "C",
  Geography: "C",
  Agriculture: "D",
});
