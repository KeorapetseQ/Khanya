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

export interface EntryRequirements {
  /** Minimum number of subjects passed at `passGrade` or better. */
  minPasses: number;
  passGrade: Grade;
  required: SubjectRequirement[];
  /** Minimum total points of the best `aggregateSubjects` subjects, if used. */
  minAggregatePoints?: number;
  aggregateSubjects?: number;
}

export type QualificationType = "Certificate" | "Diploma" | "Degree";

export interface Course {
  id: string;
  institutionId: string;
  name: string;
  faculty: string;
  durationYears: number;
  qualification: QualificationType;
  requirements: EntryRequirements;
  /** Subjects most important for success in this course (used for ranking). */
  keySubjects: string[];
  interests: Interest[];
  /** true = details not yet confirmed against an official source. */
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
