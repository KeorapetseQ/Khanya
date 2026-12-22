import { describe, expect, it } from "vitest";
import {
  almostEligibleCourses,
  apsScore,
  bestGrades,
  countAtLeast,
  describeGap,
  eligibleCourses,
  evaluateCourse,
  groupByInstitution,
} from "@/lib/eligibility";
import { courses } from "../data/courses";
import { institutions } from "../data/institutions";
import { scholarships } from "../data/scholarships";
import { GRADES } from "@/config/grades";
import { fiveCs, makeCourse, makeInstitution, results, scienceStudent } from "./fixtures";

describe("helpers", () => {
  it("keeps the best grade when a subject is entered twice", () => {
    const g = bestGrades(results({ Mathematics: "D" }).concat(results({ mathematics: "B" })));
    expect(g.get("mathematics")).toBe("B");
    expect(g.size).toBe(1);
  });

  it("counts subjects at or above a grade, optionally excluding some", () => {
    const g = bestGrades(results({ "English Language": "B", Maths: "C", Art: "D", Music: "U" }));
    expect(countAtLeast(g, "C")).toBe(2);
    expect(countAtLeast(g, "C", ["English Language"])).toBe(1);
    expect(countAtLeast(g, "D")).toBe(3);
  });

  it("calculates NUL's APS from the best six subjects (A*=1 … G=8, lower is better)", () => {
    // best six: A*(1) A(2) B(3) C(4) D(5) E(6) = 21; the G is ignored
    const g = bestGrades(results({ a: "A*", b: "A", c: "B", d: "C", e: "D", f: "E", g: "G" }));
    expect(apsScore(g)).toBe(21);
    // four Cs and two Ds = 4*4 + 2*5 = 26, NUL's usual limit
    expect(apsScore(bestGrades(results({ a: "C", b: "C", c: "C", d: "C", e: "D", f: "D" })))).toBe(26);
    expect(apsScore(bestGrades(results({ a: "C" })))).toBeNull();
  });
});

describe("evaluateCourse", () => {
  // Same shape as NUL's BSc rule: B Maths, C science, D English, C in two OTHER subjects, D in the rest.
  const course = makeCourse({
    id: "bsc",
    requirements: {
      minSubjects: 6,
      required: [
        { subject: "Mathematics", minGrade: "B" },
        { subject: ["Biology", "Physical Science"], minGrade: "C" },
        { subject: "English Language", minGrade: "D" },
      ],
      gradeCounts: [
        { grade: "C", count: 4, excluding: ["English Language"] },
        { grade: "D", count: 6 },
      ],
    },
  });

  it("is eligible when every rule is met", () => {
    const e = evaluateCourse(scienceStudent, course);
    expect(e.status).toBe("eligible");
    expect(e.gaps).toEqual([]);
    // Maths A (+1 over B), Physical Science A (+2 over C), English B (+2 over D)
    expect(e.surplus.subjects).toEqual([1, 2, 2]);
  });

  it("does not let English count towards 'C in two other subjects'", () => {
    const student = results({ Mathematics: "B", Biology: "C", "English Language": "A", Sesotho: "C", Geography: "D", History: "D" });
    const e = evaluateCourse(student, course);
    // C or better excluding English: Maths, Biology, Sesotho = 3 (needs 4)
    expect(e.gaps).toEqual([{ kind: "count", grade: "C", required: 4, current: 3, excluding: ["English Language"], steps: 1 }]);
    expect(e.status).toBe("almost");
    expect(describeGap(e.gaps[0])).toBe("You need 4 subjects at C or better (not counting English Language) — you have 3");
  });

  it("accepts any one of the alternative subjects", () => {
    const student = results({ Mathematics: "B", "Physical Science": "C", "English Language": "D", a: "C", b: "C", c: "D" });
    expect(evaluateCourse(student, course).status).toBe("eligible");
  });

  it("is almost eligible when one grade is one step short", () => {
    const student = results({ Mathematics: "C", Biology: "C", "English Language": "D", a: "C", b: "C", c: "C" });
    const e = evaluateCourse(student, course);
    expect(e.status).toBe("almost");
    expect(e.gaps).toEqual([{ kind: "subject", subject: "Mathematics", required: "B", current: "C", steps: 1 }]);
  });

  it("is not eligible when a required subject was not taken", () => {
    const student = results({ Mathematics: "A", "English Language": "A", a: "A", b: "A", c: "A", d: "A" });
    const e = evaluateCourse(student, course);
    expect(e.status).toBe("not");
    expect(e.gaps[0]).toMatchObject({ kind: "subject", current: null });
  });

  it("reports when too few subjects were written", () => {
    const student = results({ Mathematics: "A", Biology: "A", "English Language": "A", a: "A", b: "A" });
    const e = evaluateCourse(student, course);
    expect(e.gaps).toContainEqual({ kind: "subjects", required: 6, current: 5, steps: 1 });
  });

  it("checks NUL's APS limit (lower is better)", () => {
    const law = makeCourse({ id: "law", requirements: { minSubjects: 6, required: [], gradeCounts: [], maxAPS: 26 } });
    expect(evaluateCourse(results({ a: "C", b: "C", c: "C", d: "C", e: "D", f: "D" }), law).status).toBe("eligible");
    const e = evaluateCourse(results({ a: "C", b: "C", c: "C", d: "D", e: "D", f: "D" }), law); // APS 27
    expect(e.gaps).toEqual([{ kind: "aps", max: 26, current: 27, steps: 1 }]);
    expect(describeGap(e.gaps[0])).toMatch(/APS .* is 27 — it must be 26 or lower/);
  });

  it("returns 'unknown' (never eligible) when the institution publishes no requirements", () => {
    const c = makeCourse({ id: "x", requirements: null });
    expect(evaluateCourse(scienceStudent, c).status).toBe("unknown");
    expect(eligibleCourses(scienceStudent, [c])).toEqual([]);
  });

  it("matches subject names regardless of case and spacing", () => {
    const student = results({ MATHEMATICS: "B", "physical  science": "C", "english language": "D", a: "C", b: "C", c: "D" });
    expect(evaluateCourse(student, course).status).toBe("eligible");
  });
});

describe("filters and grouping", () => {
  const list = [
    makeCourse({ id: "easy", institutionId: "b", requirements: { minSubjects: 1, required: [], gradeCounts: [] } }),
    makeCourse({ id: "near", institutionId: "a", requirements: { minSubjects: 1, required: [{ subject: "Mathematics", minGrade: "A*" }], gradeCounts: [] } }),
    makeCourse({ id: "hard", institutionId: "a", requirements: fiveCs({ gradeCounts: [{ grade: "A*", count: 9 }] }) }),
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

/** Real programmes checked against the wording of their official prospectus. */
describe("official requirements", () => {
  const byId = (id: string) => {
    const c = courses.find((x) => x.id === id);
    if (!c) throw new Error(`missing course ${id}`);
    return c;
  };

  it("NUL BSc: B Maths, C science, D English, C in two others, D in the rest", () => {
    const bsc = byId("nul-bsc-general");
    const ok = results({ Mathematics: "B", "Physical Science": "C", "English Language": "D", Geography: "C", Sesotho: "C", History: "D" });
    expect(evaluateCourse(ok, bsc).status).toBe("eligible");
    const mathsC = results({ Mathematics: "C", "Physical Science": "C", "English Language": "D", Geography: "C", Sesotho: "C", History: "D" });
    expect(evaluateCourse(mathsC, bsc).gaps).toEqual([{ kind: "subject", subject: "Mathematics", required: "B", current: "C", steps: 1 }]);
  });

  it("NUL LL.B.: four Cs incl. English C, two Ds, APS ≤ 26", () => {
    const llb = byId("nul-llb");
    expect(evaluateCourse(results({ "English Language": "C", a: "C", b: "C", c: "C", d: "D", e: "D" }), llb).status).toBe("eligible");
    expect(evaluateCourse(results({ "English Language": "D", a: "C", b: "C", c: "C", d: "C", e: "D" }), llb).status).not.toBe("eligible");
  });

  it("NUL Nursing (2027/2028): B in a science and a total point score of 9 or lower", () => {
    const nursing = byId("nul-bsc-nursing-midwifery");
    // Maths B(3) + Biology B(3) + English B(3) = 9
    const ok = results({ Mathematics: "B", Biology: "B", "English Language": "B", Sesotho: "C", History: "D", Geography: "D" });
    expect(evaluateCourse(ok, nursing).status).toBe("eligible");
    // Meets every grade minimum, but Maths C(4) + Biology B(3) + English C(4) = 11
    const minimum = results({ Mathematics: "C", Biology: "B", "English Language": "C", Sesotho: "C", History: "D", Geography: "D" });
    const ev = evaluateCourse(minimum, nursing);
    expect(ev.gaps).toEqual([
      { kind: "points", max: 9, current: 11, label: "Mathematics, one science and a second science or English", steps: 2 },
    ]);
    expect(describeGap(ev.gaps[0])).toMatch(/point score .* is 11 — it must be 9 or lower/);
    // A second science counts instead of English when it is better: C(4) + B(3) + A(2) = 9
    const twoSciences = results({ Mathematics: "C", Biology: "B", "Physical Science": "A", "English Language": "C", Sesotho: "D", History: "D" });
    expect(evaluateCourse(twoSciences, nursing).status).toBe("eligible");
  });

  it("NUL BSc Physical Education and Sport: D Maths, C science, D English, C in three others", () => {
    const pes = byId("nul-bsc-physical-education-sport");
    const ok = results({ Mathematics: "D", Biology: "C", "English Language": "D", "Physical Education": "C", Sesotho: "C", History: "C" });
    expect(evaluateCourse(ok, pes).status).toBe("eligible");
    const twoOthers = results({ Mathematics: "D", Biology: "C", "English Language": "D", "Physical Education": "C", Sesotho: "C", History: "D" });
    expect(evaluateCourse(twoOthers, pes).status).toBe("almost");
  });

  it("NUL BA Business and Entrepreneurship (2027/2028) accepts a D in Mathematics", () => {
    const ba = byId("nul-iems-ba-business-entrepreneurship");
    const s = results({ "English Language": "C", Mathematics: "D", Accounting: "C", Economics: "C", Sesotho: "C", History: "D" });
    expect(evaluateCourse(s, ba).status).toBe("eligible");
  });

  it("LP Diploma in Civil Engineering: C Maths, C Physical Science, D English", () => {
    const civil = byId("lp-dip-civil-engineering");
    const s = results({ Mathematics: "C", "Physical Science": "C", "English Language": "D", a: "E", b: "E", c: "E" });
    expect(evaluateCourse(s, civil).status).toBe("eligible");
  });

  it("NHTC Diploma in General Nursing: C English, C Physical Science, D Maths", () => {
    const nursing = byId("nhtc-dip-general-nursing");
    expect(evaluateCourse(results({ "English Language": "C", "Physical Science": "C", Mathematics: "D" }), nursing).status).toBe("eligible");
    expect(evaluateCourse(results({ "English Language": "D", "Physical Science": "C", Mathematics: "D" }), nursing).status).toBe("almost");
  });

  it("LCE Diploma in Education: three Cs and two Es including English", () => {
    const dip = byId("lce-dip-education-primary");
    expect(evaluateCourse(results({ "English Language": "E", a: "C", b: "C", c: "C", d: "E" }), dip).status).toBe("eligible");
  });
});

describe("seed data", () => {
  it("every course belongs to a known institution, uses valid grades and has a source", () => {
    const ids = new Set(institutions.map((i) => i.id));
    for (const c of courses) {
      expect(ids.has(c.institutionId), c.id).toBe(true);
      expect(c.source.url, c.id).toMatch(/^https:\/\//);
      expect(c.requirementsText.length, c.id).toBeGreaterThan(10);
      for (const r of c.requirements?.required ?? []) expect(GRADES).toContain(r.minGrade);
      for (const gc of c.requirements?.gradeCounts ?? []) expect(GRADES).toContain(gc.grade);
    }
  });

  it("course ids are unique", () => {
    expect(new Set(courses.map((c) => c.id)).size).toBe(courses.length);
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
});
