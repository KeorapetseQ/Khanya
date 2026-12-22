import { describe, expect, it } from "vitest";
import { buildStudentContext, buildSystemPrompt } from "@/lib/advisor-prompt";
import { parseProfile, sanitizeProfile } from "@/lib/profile";

describe("sanitizeProfile", () => {
  it("drops invalid grades, unknown interests and bad shapes", () => {
    const p = sanitizeProfile({
      results: [{ subject: "Mathematics", grade: "B" }, { subject: "Biology", grade: "Z" }, null, { grade: "A" }],
      interests: ["health", "hacking", "health"],
    });
    expect(p).toEqual({ results: [{ subject: "Mathematics", grade: "B" }], interests: ["health"] });
  });

  it("never throws on broken JSON", () => {
    expect(parseProfile("{not json")).toEqual({ results: [], interests: [] });
    expect(parseProfile(null)).toEqual({ results: [], interests: [] });
  });
});

describe("advisor prompt", () => {
  it("asks the student to enter results when there are none", () => {
    expect(buildStudentContext(null)).toMatch(/has not entered/);
  });

  it("includes grades, eligible courses and gaps", () => {
    const ctx = buildStudentContext({
      results: [
        { subject: "English Language", grade: "B" },
        { subject: "Mathematics", grade: "C" },
        { subject: "Biology", grade: "C" },
        { subject: "Physical Science", grade: "C" },
        { subject: "Sesotho", grade: "B" },
      ],
      interests: ["health"],
    });
    expect(ctx).toContain("Mathematics C");
    expect(ctx).toContain("[TOP 5]");
    expect(ctx).toMatch(/Almost eligible/);
  });

  it("grounds the stable prompt in the app data and asks to confirm details", () => {
    const { stable } = buildSystemPrompt(null);
    expect(stable).toContain("National University of Lesotho");
    expect(stable).toContain("NMDS");
    expect(stable).toMatch(/confirm with the institution/);
    expect(stable).toMatch(/APS/);
  });
});
