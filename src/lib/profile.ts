import { isGrade } from "@/config/grades";
import { INTERESTS } from "./interests";
import type { Interest, StudentProfile, StudentResult } from "./types";

export const EMPTY_PROFILE: StudentProfile = { results: [], interests: [] };

const MAX_RESULTS = 20;

/** Clean untrusted profile data (from localStorage or a request body). Never throws. */
export function sanitizeProfile(data: unknown): StudentProfile {
  if (!data || typeof data !== "object") return EMPTY_PROFILE;
  const d = data as { results?: unknown; interests?: unknown };
  const results: StudentResult[] = Array.isArray(d.results)
    ? d.results
        .filter(
          (r): r is StudentResult =>
            !!r &&
            typeof r === "object" &&
            typeof (r as StudentResult).subject === "string" &&
            (r as StudentResult).subject.length > 0 &&
            (r as StudentResult).subject.length <= 80 &&
            isGrade((r as StudentResult).grade),
        )
        .slice(0, MAX_RESULTS)
        .map((r) => ({ subject: r.subject, grade: r.grade }))
    : [];
  const valid = new Set<string>(INTERESTS.map((i) => i.id));
  const interests: Interest[] = Array.isArray(d.interests)
    ? [...new Set(d.interests.filter((i): i is Interest => typeof i === "string" && valid.has(i)))]
    : [];
  return { results, interests };
}

export function parseProfile(raw: string | null): StudentProfile {
  if (!raw) return EMPTY_PROFILE;
  try {
    return sanitizeProfile(JSON.parse(raw));
  } catch {
    return EMPTY_PROFILE;
  }
}
