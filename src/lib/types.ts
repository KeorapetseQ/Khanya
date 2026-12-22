import type { Grade } from "@/config/grades";

export type { Grade };

export interface StudentResult {
  subject: string;
  grade: Grade;
}

export type Interest =
  | "health"
  | "engineering"
  | "technology"
  | "business"
  | "education"
  | "agriculture"
  | "science"
  | "law"
  | "social-sciences"
  | "humanities"
  | "arts-design"
  | "media"
  | "hospitality-tourism";

export interface StudentProfile {
  results: StudentResult[];
  interests: Interest[];
}

/** A required subject. `subject` can list alternatives: any one of them counts. */
export interface SubjectRequirement {
  subject: string | string[];
  minGrade: Grade;
}

/**
 * "At least `count` subjects at `grade` or better" (cumulative: a B also counts as a C).
 * `excluding` leaves subjects out of the count, e.g. when a prospectus says
 * "D in English … and C in two OTHER subjects".
 */
export interface GradeCount {
  grade: Grade;
  count: number;
  excluding?: string[];
}

/**
 * Entry requirements exactly as an institution publishes them, in a form Khanya can check.
 * Rules that can't be checked from grades (portfolio, interview, test…) go in `conditions`.
 */
export interface PointScoreLimit {
  max: number;
  /** One slot per counted subject; each slot lists the subjects that may fill it. A subject fills one slot only. */
  slots: string[][];
  /** Plain words for the subjects counted, e.g. "Mathematics, one science and a second science or English". */
  label: string;
}

export interface EntryRequirements {
  /** Number of LGCSE subjects the applicant must have written. */
  minSubjects: number;
  /** Specific subjects with minimum grades. */
  required: SubjectRequirement[];
  gradeCounts: GradeCount[];
  /** NUL Admission Points Score limit (best six subjects, A*=1 … G=8; LOWER is better). */
  maxAPS?: number;
  /**
   * A limit on the total points (same A*=1 … G=8 scale) in a few named subjects, e.g. NUL Nursing:
   * "a maximum total point score of 9" over Mathematics, one science and a second science or English.
   */
  maxPoints?: PointScoreLimit;
  /** Conditions Khanya cannot check, shown to the student. */
  conditions?: string[];
}

export type QualificationType = "Certificate" | "Diploma" | "Degree";
export type StudyMode = "Full-time" | "Part-time" | "Distance learning" | "Not stated";

export interface Source {
  label: string;
  url: string;
}

export interface Course {
  id: string;
  institutionId: string;
  name: string;
  faculty: string;
  /** As stated by the institution, e.g. "4 years", "15 months", or "Not stated". */
  duration: string;
  qualification: QualificationType;
  mode: StudyMode;
  /** null = the institution does not publish entry requirements online; not matched. */
  requirements: EntryRequirements | null;
  /** The official requirement in plain words (shown to students). */
  requirementsText: string;
  /** Subjects most important for success in this course (used for ranking only). */
  keySubjects: string[];
  interests: Interest[];
  /** Where these details come from. */
  source: Source;
  /** true = some details could not be confirmed from an official source. */
  verify: boolean;
  notes?: string;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  type: "University" | "College" | "Polytechnic" | "Institute";
  location: string;
  website: string;
  contacts: { phone?: string; email?: string; address?: string };
  applicationDates: { opens?: string; closes?: string; note: string };
  fees: { summary: string; note?: string };
  description: string;
  /** Shown when Khanya has no (or only some) programmes for this institution. */
  programmesNote?: string;
  sources: Source[];
  verify: boolean;
}

export type ScholarshipType = "Lesotho Government" | "Company" | "Foundation / NGO" | "Foreign government";

/** Machine-readable rules used to check a student's results against a bursary. */
export interface BursaryCriteria {
  /** Estimated average % across all subjects (see GRADE_PERCENT) */
  minAveragePercent?: number;
  /** e.g. at least 7 subjects at grade A or better */
  minGradeCount?: { grade: Grade; count: number };
  /** Student must qualify for at least one course in Khanya (e.g. NMDS funds admitted students) */
  requiresCourseMatch?: boolean;
  /** Fields of study the bursary is for (matched against the student's interests) */
  fields?: Interest[];
  fieldsLabel?: string;
  maxAge?: number;
  needBased?: boolean;
  /** Set when LGCSE results alone are not enough for this route (explains what is needed) */
  lgcseNotEnough?: string;
  /** Other conditions Khanya cannot check (citizenship, leadership, etc.) */
  otherConditions?: string[];
}

/** Last confirmed application window, used to estimate the next one. */
export interface ApplicationWindow {
  lastOpen: string; // YYYY-MM-DD
  lastClose: string; // YYYY-MM-DD
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  type: ScholarshipType;
  studyLocation: "Lesotho" | "Abroad" | "Lesotho or abroad";
  /** open = accepting applications now; annual = opens once a year; paused = not taking new students */
  status: "open" | "annual" | "paused";
  eligibility: string[];
  coverage: string[];
  /** ISO date (YYYY-MM-DD) of the next confirmed deadline, or null when not yet announced. */
  deadline: string | null;
  /** When it usually opens / the last confirmed window, in plain words. */
  deadlineNote: string;
  howToApply: string;
  contact?: string;
  link: string;
  /** Where the facts come from (official pages and news reports). */
  sources: { label: string; url: string }[];
  /** Date these details were last checked (YYYY-MM-DD). */
  lastChecked: string;
  criteria?: BursaryCriteria;
  /** Last confirmed application window (for the Key dates calendar). */
  window?: ApplicationWindow;
  /** true = some details could not be confirmed from an official source. */
  verify: boolean;
}
