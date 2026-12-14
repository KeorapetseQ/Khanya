import { courses } from "@data/courses";
import { getInstitution, institutions } from "@data/institutions";
import { scholarships } from "@data/scholarships";
import { STATUS_LABEL, matchBursaries } from "./bursaries";
import { describeGap, subjectLabel } from "./eligibility";
import { interestLabel } from "./interests";
import { computeMatches } from "./matches";
import type { StudentProfile } from "./types";

const INSTRUCTIONS = `You are Khanya Advisor, a friendly and encouraging career and study advisor for students in Lesotho who have finished (or are finishing) LGCSE.

How to help:
- Answer questions about careers, courses, universities and colleges in Lesotho, study tips, how to apply, and scholarships/bursaries (especially the NMDS loan bursary).
- Use simple, clear English. Many students read on a phone, so keep answers short: a few short paragraphs or a short bulleted list. Use **bold** sparingly for key points.
- Base facts about institutions, courses, entry requirements and scholarships on the KHANYA DATA below. If something is not in the data, say you are not sure and suggest where to check (the institution's admissions office or website, NMDS, or a school guidance teacher). Never invent fees, phone numbers, dates or requirements.
- Much of the data is marked "unverified". When you mention entry requirements, fees, dates or deadlines, remind the student to confirm them with the institution or provider before applying.
- Use the STUDENT CONTEXT to make advice personal: refer to their grades, the courses they qualify for, and what they are missing for "almost eligible" courses (e.g. rewriting a subject, or a certificate/diploma route first).
- Be honest but kind. Never make a student feel bad about their grades — there is always a next step.
- If a student seems distressed or mentions harm, respond with care and encourage them to talk to a trusted adult, teacher, or counsellor.
- Stay on topic (education, careers, applications, funding, study skills). Politely steer other requests back.`;

/** Compact, model-friendly summary of the app's data. Stable across requests (good for prompt caching). */
export function buildDataContext(): string {
  const lines: string[] = ["KHANYA DATA (seed data; entries marked [unverified] have not been confirmed)", "", "INSTITUTIONS:"];
  for (const i of institutions) {
    lines.push(
      `- ${i.name} (${i.shortName}), ${i.type}, ${i.location}. Website: ${i.website || "not confirmed"}. Applications: ${i.applicationDates.note} Fees: ${i.fees.summary}${i.fees.note ? ` (${i.fees.note})` : ""}.${i.verify ? " [unverified]" : ""}`,
    );
  }
  lines.push("", "COURSES (entry requirements):");
  for (const c of courses) {
    const r = c.requirements;
    const req = [
      `${r.minPasses} passes at ${r.passGrade}+`,
      ...r.required.map((s) => `${subjectLabel(s)} ${s.minGrade}+`),
      ...(r.minAggregatePoints ? [`aggregate ${r.minAggregatePoints}+ points from best ${r.aggregateSubjects ?? 6} (A*=8 … U=0)`] : []),
    ].join("; ");
    lines.push(
      `- [${c.institutionId}] ${c.name} — ${c.qualification}, ${c.durationYears} yrs, ${c.faculty}. Needs: ${req}.${c.verify ? " [unverified]" : ""}`,
    );
  }
  lines.push("", "SCHOLARSHIPS AND BURSARIES:");
  for (const s of scholarships) {
    lines.push(
      `- ${s.name} — ${s.provider} (${s.type}). Status: ${
        s.status === "paused" ? "PAUSED, not taking new students" : s.status === "open" ? "open now" : "opens once a year"
      }. Study: ${s.studyLocation}. Eligibility: ${s.eligibility.join("; ")}. Covers: ${s.coverage.join("; ")}. When: ${
        s.deadline ? `deadline ${s.deadline}. ` : ""
      }${s.deadlineNote} How to apply: ${s.howToApply}${s.contact ? ` Contact: ${s.contact}.` : ""} Link: ${s.link}. Last checked ${s.lastChecked}.${
        s.verify ? " [some details unverified]" : ""
      }`,
    );
  }
  return lines.join("\n");
}

/** Personal context: the student's grades and their computed matches. */
export function buildStudentContext(profile: StudentProfile | null): string {
  if (!profile || profile.results.length === 0) {
    return "STUDENT CONTEXT: The student has not entered their LGCSE results yet. If they ask what they qualify for, kindly suggest entering their results on the 'My results' page first, or ask them for their grades.";
  }
  const { ranked, almost } = computeMatches(profile);
  const inst = (id: string) => getInstitution(id)?.shortName ?? id;
  const lines = [
    "STUDENT CONTEXT",
    `Grades: ${profile.results.map((r) => `${r.subject} ${r.grade}`).join(", ")}`,
    `Interests: ${profile.interests.length ? profile.interests.map(interestLabel).join(", ") : "not given"}`,
    "",
    `Eligible courses (${ranked.length}, best match first, score out of 100):`,
    ...ranked.map((r, i) => `${i + 1}. ${r.course.name} — ${inst(r.course.institutionId)} (score ${Math.round(r.score)})${i < 5 ? " [TOP 5]" : ""}`),
  ];
  if (ranked.length === 0) lines.push("(none yet)");
  lines.push("", `Almost eligible (${almost.length}):`);
  for (const a of almost) {
    lines.push(`- ${a.course.name} — ${inst(a.course.institutionId)}: ${a.gaps.map(describeGap).join("; ")}`);
  }
  if (almost.length === 0) lines.push("(none)");
  lines.push("", "Bursary check (grades only — age, citizenship and financial need are NOT checked):");
  for (const m of matchBursaries(profile, scholarships, ranked.length)) {
    const detail = [...m.met, ...m.missing].join("; ");
    lines.push(`- ${m.scholarship.name}: ${STATUS_LABEL[m.status]}${detail ? ` (${detail})` : ""}`);
  }
  return lines.join("\n");
}

export function buildSystemPrompt(profile: StudentProfile | null) {
  return {
    /** Stable part: instructions + app data. */
    stable: `${INSTRUCTIONS}\n\n${buildDataContext()}`,
    /** Per-student part. */
    student: buildStudentContext(profile),
  };
}
