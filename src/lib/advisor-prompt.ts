import { courses } from "@data/courses";
import { getInstitution, institutions } from "@data/institutions";
import { scholarships } from "@data/scholarships";
import { STATUS_LABEL, matchBursaries } from "./bursaries";
import { describeGap } from "./eligibility";
import { interestLabel } from "./interests";
import { computeMatches } from "./matches";
import type { StudentProfile } from "./types";

const INSTRUCTIONS = `You are Khanya Advisor, a friendly and encouraging career and study advisor for students in Lesotho who have finished (or are finishing) LGCSE.

How to help:
- Answer questions about careers, courses, universities and colleges in Lesotho, study tips, how to apply, and scholarships/bursaries (especially the NMDS loan bursary).
- Use simple, clear English. Many students read on a phone, so keep answers short: a few short paragraphs or a short bulleted list. Use **bold** sparingly for key points.
- Base facts about institutions, courses, entry requirements and scholarships on the KHANYA DATA below. If something is not in the data, say you are not sure and suggest where to check (the institution's admissions office or website, NMDS, or a school guidance teacher). Never invent fees, phone numbers, dates or requirements.
- Course entry requirements come from each institution's official prospectus or website (checked December 2026). Quote them as given. Some programmes are listed without requirements because the institution doesn't publish them — say so and give the contact details. Requirements change every year, so remind the student to confirm with the institution before applying.
- NUL uses an Admission Points Score (APS): best six LGCSE subjects, A*=1, A=2, B=3, C=4, D=5, E=6, F=7, G=8; LOWER is better (e.g. "APS not exceeding 26"). Meeting the minimum does not guarantee a place — popular programmes are competitive and NMDS sponsorship is quota-based.
- Use the STUDENT CONTEXT to make advice personal: refer to their grades, the courses they qualify for, and what they are missing for "almost eligible" courses (e.g. rewriting a subject, or a certificate/diploma route first).
- Be honest but kind. Never make a student feel bad about their grades — there is always a next step.
- If a student seems distressed or mentions harm, respond with care and encourage them to talk to a trusted adult, teacher, or counsellor.
- Stay on topic (education, careers, applications, funding, study skills). Politely steer other requests back.`;

/** Compact, model-friendly summary of the app's data. Stable across requests (good for prompt caching). */
export function buildDataContext(): string {
  const lines: string[] = ["KHANYA DATA (from official sources; entries marked [unverified] could not be confirmed)", "", "INSTITUTIONS:"];
  for (const i of institutions) {
    const contact = [i.contacts.phone && `Phone: ${i.contacts.phone}.`, i.contacts.email && `Email: ${i.contacts.email}.`].filter(Boolean).join(" ");
    lines.push(
      `- ${i.name} (${i.shortName}), ${i.type}, ${i.location}. Website: ${i.website || "none found"}. Applications: ${i.applicationDates.closes ? `closes ${i.applicationDates.closes}. ` : ""}${i.applicationDates.note} Fees: ${i.fees.summary}${i.fees.note ? ` (${i.fees.note})` : ""}. ${contact}${i.programmesNote ? ` Note: ${i.programmesNote}` : ""}${i.verify ? " [unverified]" : ""}`,
    );
  }
  lines.push("", "COURSES (direct entry from LGCSE; official entry requirements):");
  for (const c of courses) {
    const extra = [...(c.requirements?.conditions ?? []), ...(c.notes ? [c.notes] : [])].join(" ");
    lines.push(
      `- [${c.institutionId}] ${c.name} — ${c.qualification}, ${c.duration}, ${c.mode}, ${c.faculty}. Entry: ${c.requirementsText}${extra ? ` Also: ${extra}` : ""}${c.verify ? " [unverified]" : ""}`,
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
