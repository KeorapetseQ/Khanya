import { describe, expect, it } from "vitest";
import { evaluateCourse } from "@/lib/eligibility";
import { exceedScore, interestScore, keySubjectScore, rankCourses, scoreCourse, topCourses } from "@/lib/ranking";
import { makeCourse, results, scienceStudent } from "./fixtures";

const maths = makeCourse({
  id: "maths-heavy",
  requirements: { minSubjects: 5, required: [{ subject: "Mathematics", minGrade: "C" }], gradeCounts: [{ grade: "C", count: 5 }] },
  keySubjects: ["Mathematics", "Physical Science"],
  interests: ["engineering"],
});
const arts = makeCourse({
  id: "arts",
  requirements: { minSubjects: 5, required: [{ subject: "English Language", minGrade: "C" }], gradeCounts: [{ grade: "C", count: 5 }] },
  keySubjects: ["Literature in English", "History"],
  interests: ["humanities"],
});

describe("score parts", () => {
  it("exceedScore is 0 at the exact minimum and grows with surplus", () => {
    const exact = results({ Mathematics: "C", a: "C", b: "C", c: "C", d: "C" });
    expect(exceedScore(evaluateCourse(exact, maths))).toBe(0);
    const strong = results({ Mathematics: "A*", a: "A", b: "A", c: "A", d: "A", e: "A", f: "A", g: "A", h: "A" });
    expect(exceedScore(evaluateCourse(strong, maths))).toBe(1);
  });

  it("keySubjectScore rewards strong grades in key subjects", () => {
    const e = evaluateCourse(scienceStudent, maths);
    // Mathematics A (7/8) and Physical Science A (7/8)
    expect(keySubjectScore(scienceStudent, e)).toBeCloseTo(7 / 8);
    // student took neither Literature nor History
    expect(keySubjectScore(scienceStudent, evaluateCourse(scienceStudent, arts))).toBe(0);
  });

  it("keySubjectScore supports 'A|B' alternatives", () => {
    const c = makeCourse({ id: "x", keySubjects: ["Biology|Combined Science"] });
    const s = results({ "Combined Science": "B" });
    expect(keySubjectScore(s, evaluateCourse(s, c))).toBeCloseTo(6 / 8);
  });

  it("interestScore is null with no interests, 0 with no match, >0 with a match", () => {
    const e = evaluateCourse(scienceStudent, maths);
    expect(interestScore([], e)).toBeNull();
    expect(interestScore(["law"], e)).toBe(0);
    expect(interestScore(["engineering"], e)).toBeGreaterThan(0);
  });
});

describe("rankCourses", () => {
  it("puts courses that suit the student's strengths first", () => {
    const evals = [arts, maths].map((c) => evaluateCourse(scienceStudent, c));
    const ranked = rankCourses(scienceStudent, [], evals);
    expect(ranked[0].course.id).toBe("maths-heavy");
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });

  it("interests can change the order", () => {
    const balanced = results({ "English Language": "B", Mathematics: "B", "Physical Science": "B", "Literature in English": "B", History: "B", a: "C" });
    const evals = [maths, arts].map((c) => evaluateCourse(balanced, c));
    expect(rankCourses(balanced, ["humanities"], evals)[0].course.id).toBe("arts");
    expect(rankCourses(balanced, ["engineering"], evals)[0].course.id).toBe("maths-heavy");
  });

  it("scores are between 0 and 100", () => {
    const r = scoreCourse(scienceStudent, ["engineering"], evaluateCourse(scienceStudent, maths));
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("is stable: equal scores are ordered by name", () => {
    const a = makeCourse({ id: "b-course", name: "B course" });
    const b = makeCourse({ id: "a-course", name: "A course" });
    const s = results({ a: "C", b: "C", c: "C", d: "C", e: "C" });
    const ranked = rankCourses(s, [], [a, b].map((c) => evaluateCourse(s, c)));
    expect(ranked.map((r) => r.course.name)).toEqual(["A course", "B course"]);
  });

  it("topCourses returns at most 5 by default", () => {
    const many = Array.from({ length: 8 }, (_, i) => makeCourse({ id: `c${i}` }));
    const s = results({ a: "B", b: "B", c: "B", d: "B", e: "B" });
    expect(topCourses(rankCourses(s, [], many.map((c) => evaluateCourse(s, c))))).toHaveLength(5);
  });
});

describe("qualification level", () => {
  it("ranks a degree above an easier certificate for the same student", () => {
    const s = results({ "English Language": "B", Mathematics: "B", "Physical Science": "B", Biology: "B", a: "B", b: "B" });
    const degree = makeCourse({ id: "degree", qualification: "Degree", requirements: { minSubjects: 6, required: [], gradeCounts: [{ grade: "C", count: 4 }] } });
    const cert = makeCourse({ id: "cert", qualification: "Certificate", requirements: { minSubjects: 1, required: [], gradeCounts: [{ grade: "E", count: 1 }] } });
    const ranked = rankCourses(s, [], [cert, degree].map((c) => evaluateCourse(s, c)));
    expect(ranked[0].course.id).toBe("degree");
  });
});
