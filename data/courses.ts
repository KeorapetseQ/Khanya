import type { Grade } from "@/config/grades";
import type {
  Course,
  EntryRequirements,
  GradeCount,
  Interest,
  QualificationType,
  Source,
  StudyMode,
  SubjectRequirement,
} from "@/lib/types";

/**
 * Programmes a school leaver can enter DIRECTLY with LGCSE results, taken from each institution's
 * official prospectus or website (see `source` on every course). Last checked: December 2026.
 *
 * Not included on purpose: programmes that need a prior diploma/degree, work experience or
 * professional registration, postgraduate programmes, and programmes whose institution publishes
 * no programme list online. When requirements are not published, `requirements` is null and
 * Khanya does not match the course.
 *
 * keySubjects / interests are Khanya's own tags, used only to rank matches.
 */

// ---------------- Sources ----------------
const NUL: Source = {
  label: "NUL Undergraduate Prospectus 2027/2028",
  url: "https://nul.ls/download/prospectus-2027-2028/",
};
const NUL_HEALTH_PAGE = "https://nul.ls/faculty-of-health-sciences/academic-programmes/";
const LP: Source = { label: "Lerotholi Polytechnic Prospectus 2026", url: "https://www.lp.ac.ls/wp-content/uploads/2026/01/2026-LP-PROSPECTUS.pdf" };
const LCE: Source = { label: "LCE Programmes Brochure 2026", url: "https://www.lce.ac.ls/Docs/2026/Brochure%20LCE.pdf" };
const nhtc = (slug: string): Source => ({ label: "NHTC programme page", url: `https://www.nhtc.ac.ls/programmes/${slug}` });
const CAS_BAFS: Source = { label: "CAS — BAFS programme page", url: "https://cas.ac.ls/bachelor-of-arts-in-financial-services-bafs/" };
const CAS_CAT: Source = { label: "CAS — CAT programme page", url: "https://cas.ac.ls/course/certified-accounting-certificate-cat/" };
const LKW: Source = { label: "Limkokwing Lesotho website (programme list)", url: "https://limkokwing.net/lesotho-home" };

// ---------------- Helpers ----------------
const ENG = (g: Grade): SubjectRequirement => ({ subject: "English Language", minGrade: g });
const MATH = (g: Grade): SubjectRequirement => ({ subject: "Mathematics", minGrade: g });
const PHYS = (g: Grade): SubjectRequirement => ({ subject: "Physical Science", minGrade: g });
const BIO = (g: Grade): SubjectRequirement => ({ subject: "Biology", minGrade: g });
const SES = (g: Grade): SubjectRequirement => ({ subject: "Sesotho", minGrade: g });
const ANY = (subjects: string[], g: Grade): SubjectRequirement => ({ subject: subjects, minGrade: g });
const AT = (grade: Grade, count: number, excluding?: string[]): GradeCount => (excluding ? { grade, count, excluding } : { grade, count });

const BIO_OR_PHYS = ["Biology", "Physical Science"];
/** NUL Science faculty: "Biology or Physical Science or other recognised basic science subjects". */
const NUL_SCIENCE = ["Biology", "Physical Science", "Combined Science"];
/** NUL Statistics / Information Systems / Computer Science: Computer Science also counts as a basic science. */
const NUL_SCIENCE_CS = [...NUL_SCIENCE, "Computer Studies"];
const COMMERCIAL = ["Economics", "Accounting", "Commerce", "Business Studies"];

function req(minSubjects: number, required: SubjectRequirement[], gradeCounts: GradeCount[], extra: Partial<EntryRequirements> = {}): EntryRequirements {
  return { minSubjects, required, gradeCounts, ...extra };
}

interface CourseInput {
  inst: string;
  slug: string;
  name: string;
  faculty: string;
  qualification: QualificationType;
  duration: string;
  mode?: StudyMode;
  requirements: EntryRequirements | null;
  text: string;
  key: string[];
  interests: Interest[];
  source: Source;
  notes?: string;
  verify?: boolean;
}

function course(c: CourseInput): Course {
  return {
    id: `${c.inst}-${c.slug}`,
    institutionId: c.inst,
    name: c.name,
    faculty: c.faculty,
    qualification: c.qualification,
    duration: c.duration,
    mode: c.mode ?? "Full-time",
    requirements: c.requirements,
    requirementsText: c.text,
    keySubjects: c.key,
    interests: c.interests,
    source: c.source,
    verify: c.verify ?? false,
    ...(c.notes ? { notes: c.notes } : {}),
  };
}

const SCI_KEY = "Physical Science|Combined Science";
const BIO_KEY = "Biology|Combined Science";

// =====================================================================
// NATIONAL UNIVERSITY OF LESOTHO (NUL) — Undergraduate Prospectus 2027/2028
// General rule for every bachelor's degree (section 3): six subjects, C or better in four including
// English Language, D or better in the other two, and an APS not exceeding 26. Faculty rules below
// replace the subject part where they differ.
// =====================================================================

/** Bachelor's degrees: the prospectus's university-wide APS limit. */
const NUL_DEGREE_APS = 26;
const deg = (r: EntryRequirements): EntryRequirements => ({ ...r, maxAPS: NUL_DEGREE_APS });
const APS_TEXT = " APS not exceeding 26 (NUL rule for all bachelor's degrees).";

const NUL_SCIENCE_RANKING =
  "Applicants are ranked by points in Mathematics, one science, and a second science or English (whichever is better); ties are broken by APS.";

/** Faculty of Agriculture: direct entry into Year 1. */
const NUL_AGRI = deg(
  req(6, [MATH("C"), ENG("D"), ANY(NUL_SCIENCE, "C")], [AT("C", 4, ["English Language"]), AT("D", 6)], {
    conditions: [
      "Applicants are ranked by points in Mathematics, one science, and another science, English Language or Agriculture (whichever is better).",
    ],
  }),
);
const NUL_AGRI_TEXT =
  "6 LGCSE subjects; C or better in Mathematics; D or better in English Language; C or better in Biology, Physical Science or another recognised science; C in two other subjects; D in the remaining one." +
  APS_TEXT;

/** "C in four subjects including English, D in the remaining two" — used across many NUL degrees. */
const NUL_FOUR_C = deg(req(6, [ENG("C")], [AT("C", 4), AT("D", 6)]));
const NUL_FOUR_C_TEXT = "6 LGCSE subjects; C or better in at least 4 subjects including English Language; D or better in the other 2." + APS_TEXT;

const NUL_FOUR_C_MATH = deg(req(6, [ENG("C"), MATH("C")], [AT("C", 4), AT("D", 6)]));
const NUL_FOUR_C_MATH_TEXT =
  "6 LGCSE subjects; C or better in 4 subjects including English Language and Mathematics; D or better in the other 2." + APS_TEXT;

/** Health Sciences: Maths, a science and English at the given grades, C in one other, D in two others. */
const NUL_HEALTH = (maths: Grade, science: Grade, extra: Partial<EntryRequirements> = {}) =>
  deg(req(6, [MATH(maths), ANY(NUL_SCIENCE, science), ENG("C")], [AT("C", 4), AT("D", 6)], { conditions: [NUL_SCIENCE_RANKING], ...extra }));
const NUL_HEALTH_TEXT = (maths: Grade, science: Grade) =>
  `6 LGCSE subjects; ${maths} or better in Mathematics; ${science} or better in Biology, Physical Science or another recognised science; C or better in English Language; C in one other subject; D in two other subjects.` +
  APS_TEXT;

const NUL_BED_CONDITIONS = [
  "Business Education and Economics Education specialisations need C or better in Mathematics.",
  "English Language Education specialisation needs B or better in English Language.",
];

const nulCourses: Course[] = [
  // ---- Faculty of Agriculture (direct entry: two programmes) ----
  course({
    inst: "nul",
    slug: "bsc-agriculture",
    name: "Bachelor of Science in Agriculture",
    faculty: "Agriculture",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_AGRI,
    text: NUL_AGRI_TEXT,
    key: ["Agriculture", "Biology|Physical Science", "Mathematics"],
    interests: ["agriculture", "science"],
    source: NUL,
    notes:
      "The Faculty also offers Agricultural Extension, Animal Science, Crop Science, Soil Science, Range Resources and Ecology Management, and Consumer Science — the 2027/2028 prospectus lists these for Year 2 entry with a relevant diploma.",
  }),
  course({
    inst: "nul",
    slug: "bsc-agric-economics",
    name: "BSc in Agriculture (Agricultural Economics)",
    faculty: "Agriculture",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_AGRI,
    text: NUL_AGRI_TEXT,
    key: ["Agriculture", "Mathematics", "Economics"],
    interests: ["agriculture", "business"],
    source: NUL,
  }),

  // ---- Faculty of Education ----
  course({
    inst: "nul",
    slug: "bed",
    name: "Bachelor of Education",
    faculty: "Education",
    qualification: "Degree",
    duration: "4 years",
    requirements: { ...NUL_FOUR_C, conditions: NUL_BED_CONDITIONS },
    text: NUL_FOUR_C_TEXT,
    key: ["English Language", "Mathematics|Sesotho"],
    interests: ["education"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bed-special",
    name: "Bachelor of Education in Special Education",
    faculty: "Education",
    qualification: "Degree",
    duration: "4 years",
    requirements: { ...NUL_FOUR_C, conditions: [NUL_BED_CONDITIONS[1], "To major in special education you take a special education course in Year 1."] },
    text: NUL_FOUR_C_TEXT,
    key: ["English Language", "Sesotho"],
    interests: ["education", "social-sciences"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bsc-education",
    name: "Bachelor of Science with Education",
    faculty: "Education",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(req(6, [MATH("B"), ANY(NUL_SCIENCE, "C"), ENG("D")], [AT("C", 4, ["English Language"]), AT("D", 6)], { conditions: [NUL_SCIENCE_RANKING] })),
    text:
      "6 LGCSE subjects; B or better in Mathematics; C or better in Biology, Physical Science or another recognised science; D or better in English Language; C in two other subjects; D in the remaining one." +
      APS_TEXT,
    key: ["Mathematics", SCI_KEY, BIO_KEY],
    interests: ["education", "science"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bsc-physical-education-sport",
    name: "BSc in Physical Education and Sport",
    faculty: "Education",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(
      req(6, [MATH("D"), ANY(NUL_SCIENCE, "C"), ENG("D")], [AT("C", 4, ["English Language", "Mathematics"]), AT("D", 6)], {
        conditions: ["You must be certified medically fit to take part in physical activities.", NUL_SCIENCE_RANKING],
      }),
    ),
    text:
      "6 LGCSE subjects; D or better in Mathematics; C or better in Biology, Physical Science or another recognised science; D or better in English Language; C or better in three other subjects (Physical Education may count)." +
      APS_TEXT,
    key: ["Physical Education", BIO_KEY, "English Language"],
    interests: ["education", "health"],
    source: NUL,
  }),

  // ---- Faculty of Health Sciences ----
  course({
    inst: "nul",
    slug: "bsc-nursing-midwifery",
    name: "Bachelor of Science in Nursing and Midwifery",
    faculty: "Health Sciences",
    qualification: "Degree",
    duration: "5 years",
    requirements: NUL_HEALTH("C", "B", {
      maxPoints: {
        max: 9,
        slots: [["Mathematics"], NUL_SCIENCE, [...NUL_SCIENCE, "English Language"]],
        label: "Mathematics, one science and a second science or English",
      },
      conditions: [
        "The prospectus sets “a maximum total point score of 9”. Khanya works this out on NUL's point scale (A*=1 … G=8) using the ranking subjects: Mathematics, one science, and a second science or English (whichever is better). For example B, B, B = 9.",
        `NUL's Faculty of Health Sciences page also says applicants must sit for and pass a psychometric test (${NUL_HEALTH_PAGE}).`,
      ],
    }),
    text:
      "6 LGCSE subjects; C or better in Mathematics; B or better in Biology, Physical Science or another recognised science; C or better in English Language; C in one other subject; D in two other subjects; a maximum total point score of 9." +
      APS_TEXT,
    key: [BIO_KEY, "English Language", "Mathematics"],
    interests: ["health"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bpharm",
    name: "Bachelor of Pharmacy (Honours)",
    faculty: "Health Sciences",
    qualification: "Degree",
    duration: "5 years",
    requirements: NUL_HEALTH("B", "C"),
    text: NUL_HEALTH_TEXT("B", "C"),
    key: ["Mathematics", SCI_KEY, BIO_KEY],
    interests: ["health", "science"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bsc-environmental-health",
    name: "Bachelor of Science in Environmental Health",
    faculty: "Health Sciences",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_HEALTH("C", "C"),
    text: NUL_HEALTH_TEXT("C", "C"),
    key: [BIO_KEY, SCI_KEY, "Mathematics"],
    interests: ["health", "science"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bsc-nutrition",
    name: "Bachelor of Science in Nutrition",
    faculty: "Health Sciences",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_HEALTH("C", "C"),
    text: NUL_HEALTH_TEXT("C", "C"),
    key: [BIO_KEY, "Food and Nutrition", "Mathematics"],
    interests: ["health", "science"],
    source: NUL,
  }),

  // ---- Faculty of Humanities ----
  ...(
    [
      ["dip-spiritual-care", "Diploma in Spiritual Care and Counselling"],
      ["dip-applied-philosophy", "Diploma in Applied Philosophy and Public Ethics"],
    ] as const
  ).map(([slug, name]) =>
    course({
      inst: "nul",
      slug,
      name,
      faculty: "Humanities",
      qualification: "Diploma",
      duration: "2 years",
      requirements: req(6, [ENG("D")], [AT("D", 4), AT("E", 6)], { maxAPS: 32 }),
      text: "6 LGCSE subjects; D or better in at least 4 subjects including English Language; E or better in the other 2; APS not exceeding 32.",
      key: ["English Language", "Religious Studies|Literature in English"],
      interests: ["humanities", "social-sciences"],
      source: NUL,
    }),
  ),
  ...(
    [
      ["ba-humanities", "Bachelor of Arts in Humanities", ["English Language", "Sesotho", "History|Literature in English"], ["humanities"]],
      ["ba-spiritual-care", "BA in Spiritual Care and Counselling", ["English Language", "Religious Studies"], ["humanities", "social-sciences"]],
      ["ba-practical-philosophy", "BA in Practical Philosophy and Applied Ethics", ["English Language", "Religious Studies|History"], ["humanities"]],
      ["ba-library-information", "BA in Library and Information Studies", ["English Language", "Computer Studies"], ["humanities", "technology"]],
      ["journalism-media", "Bachelor of Journalism and Media Studies", ["English Language", "Literature in English", "Sesotho"], ["media", "humanities"]],
    ] as const
  ).map(([slug, name, key, interests]) =>
    course({
      inst: "nul",
      slug,
      name,
      faculty: "Humanities",
      qualification: "Degree",
      duration: "4 years",
      requirements: NUL_FOUR_C,
      text: NUL_FOUR_C_TEXT,
      key: [...key],
      interests: [...interests],
      source: NUL,
    }),
  ),

  // ---- Faculty of Law ----
  course({
    inst: "nul",
    slug: "llb",
    name: "Bachelor of Laws (LL.B.) — 5-year programme",
    faculty: "Law",
    qualification: "Degree",
    duration: "5 years",
    requirements: { ...NUL_FOUR_C, conditions: ["Admission is on merit. Ties in APS are broken by grades in Literature in English, History and Development Studies."] },
    text: NUL_FOUR_C_TEXT,
    key: ["English Language", "History|Literature in English", "Development Studies"],
    interests: ["law"],
    source: NUL,
  }),

  // ---- Faculty of Science and Technology ----
  course({
    inst: "nul",
    slug: "bsc-general",
    name: "Bachelor of Science (BSc General)",
    faculty: "Science and Technology",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(req(6, [MATH("B"), ANY(NUL_SCIENCE, "C"), ENG("D")], [AT("C", 4, ["English Language"]), AT("D", 6)], { conditions: [NUL_SCIENCE_RANKING] })),
    text:
      "6 LGCSE subjects; B or better in Mathematics; C or better in Biology, Physical Science or another recognised science; D or better in English Language; C in two other subjects; D in the remaining one." +
      APS_TEXT,
    key: ["Mathematics", SCI_KEY, BIO_KEY],
    interests: ["science"],
    source: NUL,
    notes:
      "After Year 1 you can major in Biology, Chemistry, Physics, Mathematics, Computer Science or Environmental Science, or go on to Biotechnology, Chemical Technology, or Engineering in Electronics or Computer Systems and Networks.",
  }),
  course({
    inst: "nul",
    slug: "bsc-computer-science",
    name: "BSc in Computer Science (Single Major)",
    faculty: "Science and Technology",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(req(6, [MATH("B"), ANY(NUL_SCIENCE_CS, "C"), ENG("D")], [AT("C", 4, ["English Language"]), AT("D", 6)], { conditions: [NUL_SCIENCE_RANKING] })),
    text:
      "6 LGCSE subjects; B or better in Mathematics; C or better in a science (Computer Science counts); D or better in English Language; C in two other subjects; D in the remaining one." +
      APS_TEXT,
    key: ["Mathematics", "Computer Studies", SCI_KEY],
    interests: ["technology", "science"],
    source: NUL,
  }),
  ...(
    [
      ["bsc-statistics", "BSc in Statistics", ["Mathematics", "Computer Studies", "Economics"]],
      ["bsc-information-systems", "BSc in Information Systems", ["Mathematics", "Computer Studies", "English Language"]],
    ] as const
  ).map(([slug, name, key]) =>
    course({
      inst: "nul",
      slug,
      name,
      faculty: "Science and Technology",
      qualification: "Degree",
      duration: "4 years",
      requirements: deg(req(6, [MATH("B"), ANY(NUL_SCIENCE_CS, "C"), ENG("C")], [AT("C", 4), AT("D", 6)], { conditions: [NUL_SCIENCE_RANKING] })),
      text:
        "6 LGCSE subjects; B or better in Mathematics; C or better in a science (Computer Science counts); C or better in English Language; C in one other subject; D in the remaining two." +
        APS_TEXT,
      key: [...key],
      interests: ["technology", "science"],
      source: NUL,
    }),
  ),
  course({
    inst: "nul",
    slug: "burp",
    name: "Bachelor of Urban and Regional Planning (BURP)",
    faculty: "Science and Technology",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(
      req(6, [MATH("C"), ENG("C"), ANY([...NUL_SCIENCE, "Geography"], "C")], [AT("C", 4), AT("D", 6)], {
        conditions: ["Applicants are ranked by APS using Mathematics, English Language, the science subject and any three other subjects."],
      }),
    ),
    text: "6 LGCSE subjects; C or better in Mathematics; C or better in a science (Geography counts); C or better in English Language; C in one other subject; D in the remaining two." + APS_TEXT,
    key: ["Mathematics", "Geography", "English Language"],
    interests: ["engineering", "social-sciences"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "bsc-human-geography",
    name: "Bachelor of Science in Human Geography",
    faculty: "Science and Technology",
    qualification: "Degree",
    duration: "4 years",
    requirements: deg(
      req(6, [MATH("D"), ENG("C"), ANY([...NUL_SCIENCE, "Geography"], "C")], [AT("C", 4, ["Mathematics"]), AT("D", 6)], {
        conditions: ["Applicants are ranked by APS using Mathematics, English Language, the science subject and any three other subjects."],
      }),
    ),
    text: "6 LGCSE subjects; D or better in Mathematics; C or better in a science (Geography counts); C or better in English Language; C in two other subjects; D in the remaining one." + APS_TEXT,
    key: ["Geography", "English Language", "Development Studies"],
    interests: ["social-sciences", "science"],
    source: NUL,
  }),

  // ---- Faculty of Social Sciences ----
  course({
    inst: "nul",
    slug: "cert-personal-finance",
    name: "Certificate in Personal Finance Management",
    faculty: "Social Sciences",
    qualification: "Certificate",
    duration: "12–18 months",
    mode: "Not stated",
    requirements: req(6, [ENG("D")], [AT("D", 4)]),
    text: "6 LGCSE subjects; D or better in at least 4 subjects including English Language.",
    key: ["Accounting|Business Studies", "Mathematics", "English Language"],
    interests: ["business"],
    source: NUL,
  }),
  ...(
    [
      ["bcom-accounting-finance", "BCom in Accounting and Finance", ["Accounting", "Mathematics", "Economics"]],
      ["bcom-marketing", "BCom in Marketing", ["Business Studies|Commerce", "Mathematics", "English Language"]],
      ["bcom-hrm", "BCom in Human Resource Management", ["Business Studies|Commerce", "English Language", "Mathematics"]],
    ] as const
  ).map(([slug, name, key]) =>
    course({
      inst: "nul",
      slug,
      name,
      faculty: "Social Sciences",
      qualification: "Degree",
      duration: "4 years",
      requirements: NUL_FOUR_C_MATH,
      text: NUL_FOUR_C_MATH_TEXT,
      key: [...key],
      interests: ["business"],
      source: NUL,
    }),
  ),
  course({
    inst: "nul",
    slug: "ba-economics",
    name: "Bachelor of Arts in Economics",
    faculty: "Social Sciences",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_FOUR_C_MATH,
    text: NUL_FOUR_C_MATH_TEXT,
    key: ["Economics", "Mathematics"],
    interests: ["business", "social-sciences"],
    source: NUL,
    notes: "Minors: Business Administration, Mathematics or Statistics.",
  }),
  course({
    inst: "nul",
    slug: "ba-demography-statistics",
    name: "BA in Demography and Statistics (Double Major)",
    faculty: "Social Sciences",
    qualification: "Degree",
    duration: "4 years",
    requirements: NUL_FOUR_C_MATH,
    text: NUL_FOUR_C_MATH_TEXT,
    key: ["Mathematics", "Geography|Development Studies"],
    interests: ["social-sciences", "science"],
    source: NUL,
  }),
  ...(
    [
      ["ba-sociology", "Bachelor of Arts in Sociology", undefined],
      ["bsw", "Bachelor of Social Work", undefined],
      ["ba-public-administration", "Bachelor of Arts in Public Administration", "Also offered as a double major."],
      ["ba-political-science", "Bachelor of Arts in Political Science", "Also offered as a double major."],
    ] as const
  ).map(([slug, name, notes]) =>
    course({
      inst: "nul",
      slug,
      name,
      faculty: "Social Sciences",
      qualification: "Degree",
      duration: "4 years",
      requirements: NUL_FOUR_C,
      text: NUL_FOUR_C_TEXT,
      key: ["English Language", "Development Studies|History", "Geography"],
      interests: ["social-sciences"],
      source: NUL,
      ...(notes ? { notes } : {}),
    }),
  ),

  // ---- Institute of Extra-Mural Studies (Open and Distance Learning: face-to-face, print and online) ----
  course({
    inst: "nul",
    slug: "iems-dip-adult-education",
    name: "Diploma in Adult Education",
    faculty: "Institute of Extra-Mural Studies",
    qualification: "Diploma",
    duration: "3 years",
    mode: "Distance learning",
    requirements: req(6, [ENG("D")], [AT("D", 4), AT("E", 5)]),
    text: "6 LGCSE subjects; D or better in 4 subjects including English Language; E or better in one other subject.",
    key: ["English Language", "Sesotho"],
    interests: ["education", "social-sciences"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "iems-dip-mass-communication",
    name: "Diploma in Mass Communication",
    faculty: "Institute of Extra-Mural Studies",
    qualification: "Diploma",
    duration: "3 years",
    mode: "Distance learning",
    requirements: req(6, [ENG("D"), ANY(["Sesotho", "French"], "D")], [AT("D", 4), AT("E", 6)], {
      conditions: ["The prospectus says “English Language and any other language” — Khanya counts Sesotho or French."],
    }),
    text: "6 LGCSE subjects; D or better in 4 subjects including English Language and any other language; E or better in the remaining 2.",
    key: ["English Language", "Sesotho", "Literature in English"],
    interests: ["media", "humanities"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "iems-dip-management",
    name: "Diploma in Management",
    faculty: "Institute of Extra-Mural Studies",
    qualification: "Diploma",
    duration: "3 years",
    mode: "Distance learning",
    requirements: req(6, [ENG("D"), MATH("D")], [AT("D", 4), AT("E", 5)]),
    text: "6 LGCSE subjects; D or better in 4 subjects including English Language and Mathematics; at least E in one other subject.",
    key: ["Business Studies|Accounting", "Mathematics"],
    interests: ["business"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "iems-bed-adult-education",
    name: "Bachelor of Education in Adult Education",
    faculty: "Institute of Extra-Mural Studies",
    qualification: "Degree",
    duration: "4 years",
    mode: "Distance learning",
    requirements: {
      ...NUL_FOUR_C,
      conditions: ["Another route: C in any 3 subjects including English Language, plus prior learning or work experience in education or community development."],
    },
    text: "6 LGCSE subjects; C or better in any 4 subjects including English Language; D or better in 2 others; APS not exceeding 26.",
    key: ["English Language", "Sesotho"],
    interests: ["education", "social-sciences"],
    source: NUL,
  }),
  course({
    inst: "nul",
    slug: "iems-ba-business-entrepreneurship",
    name: "BA in Business and Entrepreneurship",
    faculty: "Institute of Extra-Mural Studies",
    qualification: "Degree",
    duration: "4 years",
    mode: "Distance learning",
    requirements: deg(req(6, [ENG("C"), MATH("D")], [AT("C", 4), AT("D", 6)])),
    text: "6 LGCSE subjects; C or better in 4 subjects including English Language; D or better in Mathematics; D or better in one other subject." + APS_TEXT,
    key: ["Business Studies|Accounting", "Mathematics", "Economics"],
    interests: ["business"],
    source: NUL,
  }),
];

// =====================================================================
// LEROTHOLI POLYTECHNIC (LP) — Prospectus 2026
// "A candidate must have sat for six (6) subjects at LGCSE or its equivalent including English."
// =====================================================================

const LP_NMDS =
  "NMDS only considers degree students for sponsorship with C or better in Mathematics, Physical Science and English Language, and D or better in two other subjects.";
const LP_ENG_TECH = req(6, [MATH("C"), PHYS("C"), ENG("D")], [], { conditions: [LP_NMDS] });
const LP_ENG_TECH_TEXT = "6 LGCSE subjects including English; C or better in Mathematics and Physical Science; D or better in English Language.";
const LP_CRAFT = req(6, [MATH("E"), PHYS("E"), ENG("E")], []);
const LP_CRAFT_TEXT = "6 LGCSE subjects including English; E or better in Mathematics, Physical Science and English Language.";

const lpCourses: Course[] = [
  // ---- School of Enterprise and Management (3-year diplomas) ----
  course({
    inst: "lp",
    slug: "dip-business-management",
    name: "Diploma in Business Management",
    faculty: "School of Enterprise and Management",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [ANY(COMMERCIAL, "C"), ENG("D"), MATH("E")], []),
    text: "6 LGCSE subjects including English; C or better in Economics, Principles of Accounts, Commerce or Business Studies; D or better in English Language; E or better in Mathematics.",
    key: ["Business Studies|Accounting", "Economics", "English Language"],
    interests: ["business"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "dip-hospitality-management",
    name: "Diploma in Hospitality Management",
    faculty: "School of Enterprise and Management",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [ENG("D"), MATH("E"), ANY(["Home Economics", "Food and Nutrition", ...COMMERCIAL], "D")], []),
    text: "6 LGCSE subjects including English; D or better in English Language; E or better in Mathematics; D or better in Home Economics, Food and Nutrition, Principles of Accounts, Commerce, Business Studies or Economics.",
    key: ["Food and Nutrition|Home Economics", "English Language"],
    interests: ["hospitality-tourism", "business"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "dip-administrative-information-management",
    name: "Diploma in Administrative Information Management",
    faculty: "School of Enterprise and Management",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [ENG("C"), ANY(COMMERCIAL, "D")], [AT("D", 5)]),
    text: "6 LGCSE subjects including English; C or better in English Language; D or better in Economics, Commerce, Principles of Accounts or Business Studies; D or better in any other 3 subjects.",
    key: ["English Language", "Business Studies|Accounting", "Computer Studies"],
    interests: ["business", "technology"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "dip-marketing-management",
    name: "Diploma in Marketing Management",
    faculty: "School of Enterprise and Management",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [ANY(COMMERCIAL, "D"), ENG("D"), MATH("E")], []),
    text: "6 LGCSE subjects including English; D or better in Economics, Principles of Accounts, Commerce or Business Studies; D or better in English Language; E or better in Mathematics.",
    key: ["Business Studies|Economics", "English Language"],
    interests: ["business", "media"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "dip-tourism-management",
    name: "Diploma in Tourism Management",
    faculty: "School of Enterprise and Management",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [ENG("D"), MATH("E"), ANY(["Geography", "Travel and Tourism", ...COMMERCIAL], "D")], []),
    text: "6 LGCSE subjects including English; D or better in English Language; E or better in Mathematics; D or better in Geography, Economics, Principles of Accounts, Commerce, Business Studies or Travel and Tourism.",
    key: ["Travel and Tourism|Geography", "English Language"],
    interests: ["hospitality-tourism", "business"],
    source: LP,
  }),

  // ---- School of the Built Environment ----
  ...(
    [
      ["dip-civil-engineering", "Diploma in Civil Engineering"],
      ["dip-water-environmental-engineering", "Diploma in Water and Environmental Engineering"],
    ] as const
  ).map(([slug, name]) =>
    course({
      inst: "lp",
      slug,
      name,
      faculty: "School of the Built Environment",
      qualification: "Diploma",
      duration: "3 years",
      requirements: req(6, [MATH("C"), PHYS("C"), ENG("D")], []),
      text: "6 LGCSE subjects including English; C or better in Mathematics and Physical Science; D or better in English Language.",
      key: ["Mathematics", "Physical Science", "Design and Technology"],
      interests: ["engineering"],
      source: LP,
    }),
  ),
  course({
    inst: "lp",
    slug: "dip-construction-management",
    name: "Diploma in Construction Management",
    faculty: "School of the Built Environment",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(6, [MATH("C"), PHYS("C"), ENG("D")], [AT("E", 6)]),
    text: "6 LGCSE subjects including English; C or better in Mathematics and Physical Science; D or better in English Language; E or better in any 3 other subjects.",
    key: ["Mathematics", "Physical Science", "Design and Technology"],
    interests: ["engineering", "business"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "beng-irrigation-drainage",
    name: "Bachelor of Engineering in Irrigation and Drainage",
    faculty: "School of the Built Environment",
    qualification: "Degree",
    duration: "5 years",
    requirements: LP_ENG_TECH,
    text: LP_ENG_TECH_TEXT,
    key: ["Mathematics", "Physical Science", "Agriculture|Geography"],
    interests: ["engineering", "agriculture"],
    source: LP,
  }),
  course({
    inst: "lp",
    slug: "bachelor-architecture",
    name: "Bachelor of Architecture",
    faculty: "School of the Built Environment",
    qualification: "Degree",
    duration: "5 years",
    requirements: {
      ...LP_ENG_TECH,
      conditions: [
        "Applicants who meet the academic requirements must submit a Creative Portfolio (write-up, drawings, creative work — all their own) and attend an interview.",
        LP_NMDS,
      ],
    },
    text: `${LP_ENG_TECH_TEXT} Plus a creative portfolio and an interview.`,
    key: ["Mathematics", "Art and Design|Design and Technology", "Physical Science"],
    interests: ["engineering", "arts-design"],
    source: LP,
  }),

  // ---- School of Engineering and Technology (5-year degrees) ----
  ...(
    [
      ["bengtech-computer", "B.Eng Tech — Computer Engineering", ["Mathematics", "Computer Studies", "Physical Science"], ["engineering", "technology"]],
      ["bengtech-electronics-telecom", "B.Eng Tech — Electronics and Telecommunications Engineering", ["Mathematics", "Physical Science"], ["engineering", "technology"]],
      ["bengtech-power-systems", "B.Eng Tech — Power Systems Engineering", ["Mathematics", "Physical Science"], ["engineering"]],
      ["bengtech-mechanical", "B.Eng Tech — Mechanical Engineering", ["Mathematics", "Physical Science", "Design and Technology"], ["engineering"]],
    ] as const
  ).map(([slug, name, key, interests]) =>
    course({
      inst: "lp",
      slug,
      name,
      faculty: "School of Engineering and Technology",
      qualification: "Degree",
      duration: "5 years",
      requirements: LP_ENG_TECH,
      text: LP_ENG_TECH_TEXT,
      key: [...key],
      interests: [...interests],
      source: LP,
    }),
  ),

  // ---- Artisan Training Institute (craft certificates) ----
  ...(
    [
      ["cert-automotive", "Certificate in Automotive", "3 years"],
      ["cert-electrical-installation", "Certificate in Electrical Installation", "3 years"],
      ["cert-fitting-machining", "Certificate in Fitting and Machining", "3 years"],
      ["cert-panel-beating", "Certificate in Panel Beating and Spray Painting", "3 years"],
      ["cert-bricklaying", "Certificate in Bricklaying and Plastering", "2 years"],
      ["cert-carpentry", "Certificate in Carpentry and Joinery", "2 years"],
      ["cert-plumbing", "Certificate in Plumbing and Sheet Metal Work", "2 years"],
    ] as const
  ).map(([slug, name, duration]) =>
    course({
      inst: "lp",
      slug,
      name,
      faculty: "Artisan Training Institute",
      qualification: "Certificate",
      duration,
      requirements: LP_CRAFT,
      text: LP_CRAFT_TEXT,
      key: ["Mathematics", "Physical Science", "Design and Technology"],
      interests: ["engineering"],
      source: LP,
    }),
  ),
  ...(
    [
      ["cert-dressmaking", "Certificate in Dressmaking"],
      ["cert-tailoring", "Certificate in Tailoring"],
    ] as const
  ).map(([slug, name]) =>
    course({
      inst: "lp",
      slug,
      name,
      faculty: "Artisan Training Institute",
      qualification: "Certificate",
      duration: "2 years",
      requirements: req(6, [ENG("E"), ANY(BIO_OR_PHYS, "E"), ANY(["Fashion and Fabrics", "Accounting", "Commerce", "Economics", "Business Studies"], "E")], []),
      text: "6 LGCSE subjects including English; E or better in English Language; E or better in Biology or Physical Science; E or better in Fashion and Fabrics, Principles of Accounts, Commerce, Economics or Business Studies.",
      key: ["Fashion and Fabrics", "Art and Design"],
      interests: ["arts-design", "business"],
      source: LP,
    }),
  ),
];

// =====================================================================
// LESOTHO COLLEGE OF EDUCATION (LCE) — Programmes Brochure 2026
// =====================================================================

const LCE_BED = req(6, [ENG("D")], [AT("C", 4), AT("D", 6)]);
const LCE_BED_TEXT = "LGCSE with C or better in at least 4 subjects and D or better in 2 others; the subjects passed must include English Language.";
const LCE_DIP = req(5, [ENG("E")], [AT("C", 3), AT("E", 5)]);
const LCE_DIP_TEXT = "LGCSE with C or better in 3 subjects and E or better in 2 more; the subjects passed must include English Language.";

const lceCourses: Course[] = [
  course({
    inst: "lce",
    slug: "bed-primary",
    name: "B.Ed. Primary Education",
    faculty: "Education",
    qualification: "Degree",
    duration: "At least 4 years",
    requirements: LCE_BED,
    text: LCE_BED_TEXT,
    key: ["English Language", "Sesotho", "Mathematics"],
    interests: ["education"],
    source: LCE,
    notes: "Taught in a blended mode (face-to-face and online).",
  }),
  course({
    inst: "lce",
    slug: "bed-preschool-foundation",
    name: "B.Ed. Preschool and Foundation Phase Education",
    faculty: "Education",
    qualification: "Degree",
    duration: "At least 4 years",
    requirements: LCE_BED,
    text: LCE_BED_TEXT,
    key: ["English Language", "Sesotho"],
    interests: ["education"],
    source: LCE,
    notes: "Taught in a blended mode (face-to-face and online).",
  }),
  course({
    inst: "lce",
    slug: "dip-education-secondary",
    name: "Diploma in Education (Secondary)",
    faculty: "Education",
    qualification: "Diploma",
    duration: "At least 2.5 years",
    requirements: LCE_DIP,
    text: LCE_DIP_TEXT,
    key: ["English Language", "Mathematics|Biology|Geography"],
    interests: ["education"],
    source: LCE,
    notes:
      "Specialisations: Languages; Pure Sciences; Arts and Social Sciences; Applied Science (Agriculture, Technology and Home Economics); Accounting and Business Studies.",
  }),
  course({
    inst: "lce",
    slug: "dip-education-primary",
    name: "Diploma in Education (Primary)",
    faculty: "Education",
    qualification: "Diploma",
    duration: "At least 2.5 years",
    requirements: LCE_DIP,
    text: LCE_DIP_TEXT,
    key: ["English Language", "Sesotho", "Mathematics"],
    interests: ["education"],
    source: LCE,
  }),
  course({
    inst: "lce",
    slug: "dip-education-preschool",
    name: "Diploma in Education (Pre-School and Foundation Phase)",
    faculty: "Education",
    qualification: "Diploma",
    duration: "At least 2.5 years",
    requirements: LCE_DIP,
    text: LCE_DIP_TEXT,
    key: ["English Language", "Sesotho"],
    interests: ["education"],
    source: LCE,
  }),
  course({
    inst: "lce",
    slug: "odl-cert-ecce",
    name: "Certificate in Early Childhood Education",
    faculty: "Open and Distance Learning",
    qualification: "Certificate",
    duration: "1 year",
    mode: "Distance learning",
    requirements: req(1, [], [AT("E", 1)]),
    text: "At least a pass in one subject at LGCSE (or a second-class pass at JC level). Experience in pre-school teaching is an advantage.",
    key: ["English Language", "Sesotho"],
    interests: ["education"],
    source: LCE,
  }),
  course({
    inst: "lce",
    slug: "odl-bed-primary",
    name: "Bachelor of Education in Primary Education (BEPE)",
    faculty: "Open and Distance Learning",
    qualification: "Degree",
    duration: "At least 4 years",
    mode: "Distance learning",
    requirements: req(6, [], [AT("C", 4), AT("D", 6)]),
    text: "Sat for at least 6 subjects at LGCSE, with C or better in 4 subjects and D or better in 2 others.",
    key: ["English Language", "Sesotho", "Mathematics"],
    interests: ["education"],
    source: LCE,
  }),
  course({
    inst: "lce",
    slug: "odl-bed-preschool",
    name: "Bachelor of Education in Preschool and Foundation Phase (BEPF)",
    faculty: "Open and Distance Learning",
    qualification: "Degree",
    duration: "At least 4 years",
    mode: "Distance learning",
    requirements: req(6, [], [AT("C", 3), AT("D", 5)]),
    text: "Sat for at least 6 subjects at LGCSE, with C or better in 3 subjects and D or better in 2 others.",
    key: ["English Language", "Sesotho"],
    interests: ["education"],
    source: LCE,
  }),
];

// =====================================================================
// NATIONAL HEALTH TRAINING COLLEGE (NHTC) — programme pages on nhtc.ac.ls
// =====================================================================

const NHTC_GENERAL = "Your LGCSE (or COSC/IGCSE) must have been obtained within the last 5 years (NHTC admissions page).";

const nhtcCourses: Course[] = [
  course({
    inst: "nhtc",
    slug: "dip-general-nursing",
    name: "Diploma in General Nursing",
    faculty: "Health programmes",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(0, [ENG("C"), PHYS("C"), MATH("D")], [], { conditions: [NHTC_GENERAL] }),
    text: "LGCSE/COSC with C or better in English Language and Physical Science (Chemistry and Physics), and D in Mathematics. Recognition of prior learning is also possible.",
    key: [BIO_KEY, "English Language", "Physical Science"],
    interests: ["health"],
    source: nhtc("diploma-general-nursing"),
  }),
  ...(
    [
      ["dip-pharmacy-technology", "Diploma in Pharmacy Technology", "diploma-pharmacy-technology"],
      ["dip-medical-laboratory", "Diploma in Medical Laboratory Sciences", "diploma-medical-laboratory-sciences"],
    ] as const
  ).map(([slug, name, page]) =>
    course({
      inst: "nhtc",
      slug,
      name,
      faculty: "Health programmes",
      qualification: "Diploma",
      duration: "3 years",
      requirements: req(0, [MATH("C"), PHYS("C"), ENG("D")], [], { conditions: [NHTC_GENERAL] }),
      text: "LGCSE/COSC with C or better in Mathematics and Physical Science (Chemistry and Physics), and D in English Language.",
      key: ["Physical Science", "Mathematics", BIO_KEY],
      interests: ["health", "science"],
      source: nhtc(page),
    }),
  ),
  course({
    inst: "nhtc",
    slug: "dip-environmental-health",
    name: "Diploma in Environmental Health",
    faculty: "Health programmes",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(0, [ENG("C"), PHYS("C"), MATH("D"), SES("D")], [], { conditions: [NHTC_GENERAL] }),
    text: "LGCSE/COSC with C or better in English Language and Physical Science (Chemistry and Physics), and D in Mathematics and Sesotho.",
    key: [BIO_KEY, "Physical Science", "Geography"],
    interests: ["health", "science"],
    source: nhtc("diploma-environmental-health"),
  }),
  course({
    inst: "nhtc",
    slug: "dip-dental-therapy",
    name: "Diploma in Dental Therapy",
    faculty: "Health programmes",
    qualification: "Diploma",
    duration: "3 years",
    requirements: req(0, [MATH("C"), PHYS("C"), ENG("D"), SES("D")], [], { conditions: [NHTC_GENERAL] }),
    text: "LGCSE/COSC with C or better in Mathematics and Physical Science (Chemistry and Physics), and D in English Language and Sesotho.",
    key: ["Physical Science", BIO_KEY, "Mathematics"],
    interests: ["health"],
    source: nhtc("diploma-dental-therapy"),
  }),
  course({
    inst: "nhtc",
    slug: "cert-nursing-assistant",
    name: "Certificate in Nursing Assistant",
    faculty: "Health programmes",
    qualification: "Certificate",
    duration: "15 months",
    requirements: req(5, [ENG("D"), MATH("D"), BIO("D"), ANY(["Physical Science", "Combined Science"], "D")], [AT("D", 5)], { conditions: [NHTC_GENERAL] }),
    text: "LGCSE with at least D in 5 subjects including English Language, Mathematics, Biology, Physical Science (or Combined Science) and one other subject.",
    key: [BIO_KEY, "English Language"],
    interests: ["health"],
    source: nhtc("certificate-nursing-assistant"),
  }),
  course({
    inst: "nhtc",
    slug: "cert-auxiliary-social-work",
    name: "Certificate in Auxiliary Social Work",
    faculty: "Health programmes",
    qualification: "Certificate",
    duration: "Competency-based (depends on intake)",
    requirements: req(5, [ENG("D"), SES("D")], [AT("D", 5)], { conditions: [NHTC_GENERAL] }),
    text: "At least 5 passed subjects: D in English Language, Sesotho and any other 3 subjects.",
    key: ["English Language", "Sesotho", "Development Studies"],
    interests: ["social-sciences", "health"],
    source: nhtc("certificate-auxiliary-social-work"),
  }),
];

// =====================================================================
// CENTRE FOR ACCOUNTING STUDIES (CAS) — programme pages on cas.ac.ls
// =====================================================================

const casCourses: Course[] = [
  course({
    inst: "cas",
    slug: "bafs",
    name: "Bachelor of Arts in Financial Services (BAFS)",
    faculty: "Accounting and Finance",
    qualification: "Degree",
    duration: "4 years",
    requirements: req(6, [MATH("C"), ENG("C")], [AT("C", 4), AT("E", 6)], {
      conditions: [
        "Admission Points Score (APS) must not exceed 34 — CAS does not publish how it calculates APS, so Khanya doesn't check this.",
        "CAS asks for 'passes' in two subjects but doesn't define the grade; Khanya counts E or better.",
      ],
    }),
    text: "At least 6 LGCSE subjects; 4 credits (C or better) including Mathematics and English Language; passes in 2 other subjects; APS not exceeding 34.",
    key: ["Accounting", "Mathematics", "Economics"],
    interests: ["business"],
    source: CAS_BAFS,
    notes: "Applications: February to March each year. Classes start in July.",
  }),
  course({
    inst: "cas",
    slug: "cat",
    name: "Certified Accounting Technician Certificate (CAT)",
    faculty: "Accounting and Finance",
    qualification: "Certificate",
    duration: "12 months",
    requirements: req(4, [ANY(["Mathematics", "English Language", "Accounting"], "C")], [AT("C", 4)]),
    text: "LGCSE with at least C in 4 subjects, including Mathematics, English Language and/or Principles of Accounts.",
    key: ["Accounting", "Mathematics"],
    interests: ["business"],
    source: CAS_CAT,
    notes: "Starts in January and June. Completing CAT gives exemptions from the first three ACCA exams.",
  }),
];

// =====================================================================
// LIMKOKWING UNIVERSITY OF CREATIVE TECHNOLOGY (LESOTHO)
// The Lesotho campus website lists programmes but publishes no LGCSE entry requirements or durations.
// =====================================================================

const LKW_TEXT =
  "Limkokwing does not publish LGCSE entry requirements for its Lesotho campus online. Ask the Registry (registry@limkokwing.ac.ls).";

const lkwList: [string, string, QualificationType, Interest[], string[]][] = [
  ["Communication, Media and Broadcasting", "Diploma in Film Production", "Diploma", ["media", "arts-design"], ["English Language", "Art and Design"]],
  ["Communication, Media and Broadcasting", "Diploma in Broadcasting Radio & TV", "Diploma", ["media"], ["English Language"]],
  ["Communication, Media and Broadcasting", "Diploma in Public Relations", "Diploma", ["media", "business"], ["English Language"]],
  ["Communication, Media and Broadcasting", "Diploma in Journalism & Media", "Diploma", ["media"], ["English Language", "Literature in English"]],
  ["Communication, Media and Broadcasting", "BA in Digital Film Production", "Degree", ["media", "arts-design"], ["English Language", "Art and Design"]],
  ["Communication, Media and Broadcasting", "BA in Broadcasting & Journalism", "Degree", ["media"], ["English Language", "Literature in English"]],
  ["Communication, Media and Broadcasting", "BA in Professional Communication", "Degree", ["media", "business"], ["English Language"]],
  ["Business Management and Globalisation", "Diploma in Retail Management", "Diploma", ["business"], ["Business Studies", "Accounting"]],
  ["Business Management and Globalisation", "Diploma in Marketing", "Diploma", ["business", "media"], ["Business Studies", "Economics"]],
  ["Business Management and Globalisation", "Diploma in Business Management", "Diploma", ["business"], ["Business Studies", "Accounting"]],
  ["Business Management and Globalisation", "B Bus in International Business", "Degree", ["business"], ["Business Studies", "Economics"]],
  ["Business Management and Globalisation", "BA in Human Resource Management", "Degree", ["business", "social-sciences"], ["Business Studies", "English Language"]],
  ["Business Management and Globalisation", "B Bus in Entrepreneurship", "Degree", ["business"], ["Business Studies", "Accounting"]],
  ["Creativity in Tourism & Hospitality", "Diploma in Tourism Management", "Diploma", ["hospitality-tourism"], ["Travel and Tourism", "Geography"]],
  ["Creativity in Tourism & Hospitality", "Diploma in Hotel Management", "Diploma", ["hospitality-tourism"], ["Food and Nutrition", "Business Studies"]],
  ["Creativity in Tourism & Hospitality", "Diploma in Events Management", "Diploma", ["hospitality-tourism", "business"], ["Business Studies"]],
  ["Creativity in Tourism & Hospitality", "BA in Tourism Management", "Degree", ["hospitality-tourism", "business"], ["Travel and Tourism", "Geography"]],
  ["Design and Innovation", "Diploma in Graphic Design", "Diploma", ["arts-design"], ["Art and Design"]],
  ["Design and Innovation", "Diploma in Creative Advertising", "Diploma", ["arts-design", "media"], ["Art and Design", "English Language"]],
  ["Fashion and Lifestyle Design", "Diploma in Fashion & Apparel Design", "Diploma", ["arts-design"], ["Fashion and Fabrics", "Art and Design"]],
  ["Fashion and Lifestyle Design", "BA in Fashion & Retailing", "Degree", ["arts-design", "business"], ["Fashion and Fabrics", "Business Studies"]],
  ["Information & Communication Technology", "Diploma in Multimedia & Software Engineering", "Diploma", ["technology", "arts-design"], ["Computer Studies", "Mathematics"]],
  ["Information & Communication Technology", "Diploma in Information Technology", "Diploma", ["technology"], ["Computer Studies", "Mathematics"]],
  ["Information & Communication Technology", "Diploma in Business Information Technology", "Diploma", ["technology", "business"], ["Computer Studies", "Business Studies"]],
  ["Information & Communication Technology", "BSc in Software Engineering with Multimedia", "Degree", ["technology"], ["Computer Studies", "Mathematics"]],
  ["Information & Communication Technology", "BSc in Information Technology", "Degree", ["technology"], ["Computer Studies", "Mathematics"]],
  ["Information & Communication Technology", "BSc in Business Information Technology", "Degree", ["technology", "business"], ["Computer Studies", "Business Studies"]],
  ["Architecture and the Built Environment", "Diploma in Architecture Technology", "Diploma", ["engineering", "arts-design"], ["Art and Design", "Mathematics"]],
  ["Architecture and the Built Environment", "Bachelor of Architectural Studies", "Degree", ["engineering", "arts-design"], ["Art and Design", "Mathematics"]],
];

const lkwCourses: Course[] = lkwList.map(([faculty, name, qualification, interests, key]) =>
  course({
    inst: "luct",
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    name,
    faculty,
    qualification,
    duration: "Not stated",
    mode: "Not stated",
    requirements: null,
    text: LKW_TEXT,
    key,
    interests,
    source: LKW,
  }),
);

export const courses: Course[] = [...nulCourses, ...lpCourses, ...lceCourses, ...nhtcCourses, ...casCourses, ...lkwCourses];

export function coursesForInstitution(institutionId: string): Course[] {
  return courses.filter((c) => c.institutionId === institutionId);
}
