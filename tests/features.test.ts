import { describe, expect, it } from "vitest";
import { averagePercent, countAtOrAbove, matchBursaries, matchBursary } from "@/lib/bursaries";
import { applyChanges, bestImprovements, compare, nextGrade } from "@/lib/whatif";
import { expectedWindow, icsEvents, keyDates } from "@/lib/keydates";
import type { Scholarship, StudentProfile } from "@/lib/types";
import { scholarships } from "../data/scholarships";
import { results } from "./fixtures";

function sch(overrides: Partial<Scholarship>): Scholarship {
  return {
    id: "x",
    name: "Test bursary",
    provider: "Test",
    type: "Company",
    studyLocation: "Lesotho",
    status: "annual",
    eligibility: [],
    coverage: [],
    deadline: null,
    deadlineNote: "",
    howToApply: "",
    link: "https://example.org",
    sources: [{ label: "x", url: "https://example.org" }],
    lastChecked: "2026-12-14",
    verify: false,
    ...overrides,
  };
}

const strong: StudentProfile = {
  results: results({ "English Language": "A", Mathematics: "A*", "Physical Science": "A", Biology: "A", Sesotho: "A", Geography: "A", "Computer Studies": "A" }),
  interests: ["engineering"],
};
const average: StudentProfile = {
  results: results({ "English Language": "C", Mathematics: "D", "Physical Science": "C", Biology: "C", Sesotho: "B" }),
  interests: [],
};

describe("bursary matching", () => {
  it("estimates the average % and counts high grades", () => {
    expect(averagePercent({ results: results({ a: "A", b: "C" }), interests: [] })).toBe(70);
    expect(countAtOrAbove(strong, "A")).toBe(7);
  });

  it("is likely when grade rules are met, and lists conditions it cannot check", () => {
    const m = matchBursary(strong, sch({ criteria: { minAveragePercent: 70, fields: ["engineering"], maxAge: 28, needBased: true } }), 5);
    expect(m.status).toBe("likely");
    expect(m.met.join(" ")).toMatch(/average is about 81%/);
    expect(m.alsoNeeded).toEqual(["Aged 28 or under", "Must show financial need"]);
  });

  it("is not yet when grades fall short, and says by how much", () => {
    const m = matchBursary(average, sch({ criteria: { minGradeCount: { grade: "A", count: 7 } } }), 3);
    expect(m.status).toBe("notYet");
    expect(m.missing[0]).toMatch(/You have 0 As .* needs 7/);
  });

  it("is possible when there are no grade rules to check", () => {
    expect(matchBursary(average, sch({ criteria: { otherConditions: ["Open to all"] } }), 0).status).toBe("possible");
  });

  it("handles paused schemes and routes that need more than LGCSE", () => {
    expect(matchBursary(strong, sch({ status: "paused" }), 5).status).toBe("paused");
    expect(matchBursary(strong, sch({ criteria: { lgcseNotEnough: "Needs A-Level" } }), 5).status).toBe("notThisRoute");
  });

  it("requires a course match when asked", () => {
    expect(matchBursary(average, sch({ criteria: { requiresCourseMatch: true } }), 0).status).toBe("notYet");
    expect(matchBursary(average, sch({ criteria: { requiresCourseMatch: true } }), 2).status).toBe("likely");
  });

  it("puts field mismatches under 'also needed' instead of failing", () => {
    const m = matchBursary(average, sch({ criteria: { minAveragePercent: 50, fields: ["science"], fieldsLabel: "STEM" } }), 1);
    expect(m.status).toBe("likely");
    expect(m.alsoNeeded).toContain("Only for STEM studies");
  });

  it("sorts real data with likely matches first and paused last", () => {
    const list = matchBursaries(strong, scholarships, 20);
    expect(list[0].status).toBe("likely");
    expect(list.at(-1)!.status).toBe("paused");
    expect(list.find((m) => m.scholarship.id === "higherlife-moshoeshoe")!.status).toBe("likely");
    expect(list.find((m) => m.scholarship.id === "nmds-south-africa")!.status).toBe("notThisRoute");
  });
});

describe("what-if simulator", () => {
  it("nextGrade moves up one step and stops at A*", () => {
    expect(nextGrade("D")).toBe("C");
    expect(nextGrade("A*")).toBeNull();
  });

  it("applyChanges replaces matching subjects (any case) and adds new ones", () => {
    const out = applyChanges(results({ Mathematics: "D" }), { mathematics: "C", Agriculture: "B" });
    expect(out).toEqual([
      { subject: "Mathematics", grade: "C" },
      { subject: "Agriculture", grade: "B" },
    ]);
  });

  it("compare reports unlocked and lost courses", () => {
    const better = { ...average, results: applyChanges(average.results, { Mathematics: "C", Geography: "C" }) };
    const res = compare(average, better, scholarships);
    expect(res.after.courses).toBeGreaterThan(res.before.courses);
    expect(res.unlockedCourses.length).toBe(res.after.courses - res.before.courses);
    expect(res.lostCourses).toEqual([]);

    const worse = compare(better, average, scholarships);
    expect(worse.lostCourses.length).toBe(res.unlockedCourses.length);
  });

  it("bestImprovements finds the one-grade changes that unlock the most", () => {
    const tips = bestImprovements(average, scholarships);
    expect(tips.length).toBeGreaterThan(0);
    expect(tips[0].unlockedCourses.length).toBeGreaterThanOrEqual(tips.at(-1)!.unlockedCourses.length);
    for (const t of tips) expect(nextGrade(t.from)).toBe(t.to);
  });
});

describe("key dates", () => {
  const w = { lastOpen: "2025-09-08", lastClose: "2025-10-08" };

  it("moves the last window forward to the next year that has not closed", () => {
    expect(expectedWindow(w, new Date("2026-12-14T00:00:00Z"))).toMatchObject({ open: "2027-09-08", close: "2027-10-08", state: "expected-later" });
    expect(expectedWindow(w, new Date("2026-08-01T00:00:00Z"))).toMatchObject({ open: "2026-09-08", state: "expected-soon" });
    expect(expectedWindow(w, new Date("2026-09-20T00:00:00Z"))).toMatchObject({ open: "2026-09-08", state: "may-be-open" });
  });

  it("only lists schemes with a window and skips paused ones, soonest first", () => {
    const list = keyDates(scholarships, new Date("2026-12-14T00:00:00Z"));
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((k) => k.scholarship.status !== "paused" && k.scholarship.window)).toBe(true);
    const opens = list.map((k) => k.window.open);
    expect([...opens].sort()).toEqual(opens);
  });

  it("builds a valid calendar file with one event and alarm per item", () => {
    const list = keyDates(scholarships, new Date("2026-12-14T00:00:00Z"));
    const ics = icsEvents(list, new Date("2026-12-14T10:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trim().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)!.length).toBe(list.length);
    expect(ics.match(/BEGIN:VALARM/g)!.length).toBe(list.length);
    for (const line of ics.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
  });
});
