import type { Course, EntryRequirements, Institution, StudentResult } from "@/lib/types";
import type { Grade } from "@/config/grades";

export function results(map: Record<string, Grade>): StudentResult[] {
  return Object.entries(map).map(([subject, grade]) => ({ subject, grade }));
}

/** "5 subjects at C or better" in the new requirement format. */
export function fiveCs(extra: Partial<EntryRequirements> = {}): EntryRequirements {
  return { minSubjects: 5, required: [], gradeCounts: [{ grade: "C", count: 5 }], ...extra };
}

export function makeCourse(overrides: Partial<Course> & Pick<Course, "id">): Course {
  return {
    institutionId: "uni-a",
    name: overrides.id,
    faculty: "Science",
    duration: "4 years",
    qualification: "Degree",
    mode: "Full-time",
    requirements: fiveCs(),
    requirementsText: "test",
    keySubjects: [],
    interests: [],
    source: { label: "test", url: "https://example.org" },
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
    sources: [],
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
