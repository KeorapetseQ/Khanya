import { describe, expect, it } from "vitest";
import {
  aggregatePoints,
  bestGrades,
  countPasses,
  describeGap,
  eligibleCourses,
  almostEligibleCourses,
  evaluateCourse,
  groupByInstitution,
} from "@/lib/eligibility";
import { courses } from "../data/courses";
import { institutions } from "../data/institutions";
import { scholarships } from "../data/scholarships";
import { GRADES, isGrade } from "@/config/grades";
import { makeCourse, makeInstitution, results, scienceStudent } from "./fixtures";

describe("helpers", () => {
  it("keeps the best grade when a subject is entered twice", () => {
    const g = bestGrades(results({ Mathematics: "D" }).concat(results({ mathematics: "B" })));
    expect(g.get("mathematics")).toBe("B");
    expect(g.size).toBe(1);
  });

  it("counts passes at or above a grade", () => {
    const g = bestGrades(results({ A: "A*", B: "C", C: "D", D: "U" }));
    expect(countPasses(g, "C")).toBe(2);
    expect(countPasses(g, "D")).toBe(3);
  });

  it("sums the best N subjects for the aggregate", () => {
    // A*=8, A=7, B=6, C=5, D=4, E=3, U=0
    const g = bestGrades(results({ a: "A*", b: "A", c: "B", d: "C", e: "D", f: "E", g: "U" }));
    expect(aggregatePoints(g, 6)).toBe(8 + 7 + 6 + 5 + 4 + 3);
    expect(aggregatePoints(g, 3)).toBe(21);
  });
});

describe("evaluateCourse", () => {
  const course = makeCourse({
    id: "bsc",
    requirements: {
      minPasses: 5,
      passGrade: "C",
      required: [
        { subject: "English Language", minGrade: "C" },
        { subject: "Mathematics", minGrade: "B" },
        { subject: ["Physical Science", "Combined Science"], minGrade: "C" },
      ],
    },
  });

  it("is eligible when every requirement is met", () => {
    const e = evaluateCourse(scienceStudent, course);
    expect(e.status).toBe("eligible");
    expect(e.gaps).toEqual([]);
    // English B (+1 over C), Maths A (+1 over B), Physical Science A (+2 over C)
    expect(e.surplus.subjects).toEqual([1, 1, 2]);
    expect(e.surplus.passes).toBe(1); // 6 passes at C or better, need 5
  });

  it("accepts any one of the alternative subjects", () => {
    const student = results({ "English Language": "C", Mathematics: "B", "Combined Science": "C", a: "C", b: "C" });
    expect(evaluateCourse(student, course).status).toBe("eligible");
  });

  it("is almost eligible when one grade is one step short", () => {
    const student = results({ "English Language": "C", Mathematics: "C", "Physical Science": "C", a: "C", b: "C" });
    const e = evaluateCourse(student, course);
    expect(e.status).toBe("almost");
    expect(e.gaps).toEqual([{ kind: "subject", subject: "Mathematics", required: "B", current: "C", steps: 1 }]);
    expect(describeGap(e.gaps[0])).toContain("you have C, you need B");
  });

  it("is not eligible when a required subject was not taken", () => {
    const student = results({ "English Language": "A", Mathematics: "A", a: "A", b: "A", c: "A" });
    const e = evaluateCourse(student, course);
    expect(e.status).toBe("not");
    expect(e.gaps[0]).toMatchObject({ kind: "subject", current: null });
  });

  it("is not eligible when the gaps are too big", () => {
    const student = results({ "English Language": "E", Mathematics: "E", "Physical Science": "E" });
    expect(evaluateCourse(student, course).status).toBe("not");
  });

  it("reports a gap when there are too few passes", () => {
    // 4 subjects at C or better (English, Maths, Physical Science, Geography); History D does not count
    const student = results({ "English Language": "C", Mathematics: "B", "Physical Science": "C", Geography: "C", History: "D" });
    const e = evaluateCourse(student, course);
    expect(e.gaps).toEqual([{ kind: "passes", required: 5, current: 4, grade: "C", steps: 1 }]);
    expect(e.status).toBe("almost");
  });

  it("checks the minimum aggregate", () => {
    const withAgg = makeCourse({ id: "agg", requirements: { minPasses: 1, passGrade: "C", required: [], minAggregatePoints: 36, aggregateSubjects: 6 } });
    // best 6: A, A, A, B, B, C = 7+7+7+6+6+5 = 38
    const s = results({ a: "A", b: "A", c: "A", d: "B", e: "B", f: "C", g: "U" });
    const ok = evaluateCourse(s, withAgg);
    expect(ok.status).toBe("eligible");
    expect(ok.surplus.aggregate).toBe(2);

    const tooLow = evaluateCourse(results({ a: "B", b: "B", c: "B", d: "B", e: "B", f: "B" }), withAgg); // 36? 6*6 = 36 -> eligible
    expect(tooLow.status).toBe("eligible");
    const short = evaluateCourse(results({ a: "B", b: "B", c: "B", d: "B", e: "B", f: "C" }), withAgg); // 35
    expect(short.gaps).toEqual([{ kind: "aggregate", required: 36, current: 35, steps: 1 }]);
  });

  it("returns nothing eligible for an empty result list", () => {
    expect(eligibleCourses([], [course])).toEqual([]);
  });

  it("matches subject names regardless of case and spacing", () => {
    const student = results({ "english  language": "C", MATHEMATICS: "B", "physical science": "C", a: "C", b: "C" });
    expect(evaluateCourse(student, course).status).toBe("eligible");
  });
});

describe("filters and grouping", () => {
  const list = [
    makeCourse({ id: "easy", institutionId: "b", requirements: { minPasses: 1, passGrade: "E", required: [] } }),
    makeCourse({ id: "near", institutionId: "a", requirements: { minPasses: 1, passGrade: "E", required: [{ subject: "Mathematics", minGrade: "A*" }] } }),
    makeCourse({ id: "hard", institutionId: "a", requirements: { minPasses: 9, passGrade: "A*", required: [] } }),
  ];

  it("splits eligible and almost eligible courses", () => {
    expect(eligibleCourses(scienceStudent, list).map((e) => e.course.id)).toEqual(["easy"]);
    expect(almostEligibleCourses(scienceStudent, list).map((e) => e.course.id)).toEqual(["near"]);
  });

  it("groups by institution in institution order and drops empty groups", () => {
    const evals = list.map((c) => evaluateCourse(scienceStudent, c));
    const groups = groupByInstitution(evals, [makeInstitution("a"), makeInstitution("b"), makeInstitution("c")]);
    expect(groups.map((g) => g.institution.id)).toEqual(["a", "b"]);
    expect(groups[0].items.map((i) => i.course.id)).toEqual(["near", "hard"]);
  });
});

describe("seed data", () => {
  it("every course belongs to a known institution and uses valid grades", () => {
    const ids = new Set(institutions.map((i) => i.id));
    for (const c of courses) {
      expect(ids.has(c.institutionId), c.id).toBe(true);
      expect(isGrade(c.requirements.passGrade)).toBe(true);
      for (const r of c.requirements.required) expect(GRADES).toContain(r.minGrade);
    }
  });

  it("scholarships are well-formed and have sources", () => {
    const ids = new Set<string>();
    for (const s of scholarships) {
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      expect(s.link, s.id).toMatch(/^https?:\/\//);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      for (const src of s.sources) expect(src.url, s.id).toMatch(/^https?:\/\//);
      expect(s.lastChecked, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (s.deadline) expect(s.deadline, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("course ids are unique", () => {
    expect(new Set(courses.map((c) => c.id)).size).toBe(courses.length);
  });
});
