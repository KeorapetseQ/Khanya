import type { Grade } from "@/config/grades";
import type { Course, EntryRequirements, Interest, QualificationType, SubjectRequirement } from "@/lib/types";
import { COMMERCIALS, SCIENCES } from "./subjects";

/**
 * Seed data for courses. ALL entry requirements here are estimates based on
 * typical LGCSE admission rules and are marked `verify: true`.
 * Always confirm with the institution before applying.
 *
 * keySubjects: use "A|B" to mean "A or B".
 */

const ENG_C: SubjectRequirement = { subject: "English Language", minGrade: "C" };
const ENG_D: SubjectRequirement = { subject: "English Language", minGrade: "D" };
const MATH = (g: Grade): SubjectRequirement => ({ subject: "Mathematics", minGrade: g });
const SCI = (g: Grade): SubjectRequirement => ({ subject: SCIENCES, minGrade: g });
const PHYS = (g: Grade): SubjectRequirement => ({ subject: ["Physical Science", "Combined Science"], minGrade: g });
const BIO = (g: Grade): SubjectRequirement => ({ subject: ["Biology", "Combined Science"], minGrade: g });
const COMM = (g: Grade): SubjectRequirement => ({ subject: COMMERCIALS, minGrade: g });

function req(
  minPasses: number,
  passGrade: Grade,
  required: SubjectRequirement[],
  aggregate?: number,
): EntryRequirements {
  return aggregate === undefined
    ? { minPasses, passGrade, required }
    : { minPasses, passGrade, required, minAggregatePoints: aggregate, aggregateSubjects: 6 };
}

function course(
  institutionId: string,
  slug: string,
  name: string,
  faculty: string,
  qualification: QualificationType,
  durationYears: number,
  requirements: EntryRequirements,
  keySubjects: string[],
  interests: Interest[],
  notes?: string,
): Course {
  return {
    id: `${institutionId}-${slug}`,
    institutionId,
    name,
    faculty,
    qualification,
    durationYears,
    requirements,
    keySubjects,
    interests,
    verify: true,
    notes,
  };
}

const SCI_KEY = "Physical Science|Combined Science";
const BIO_KEY = "Biology|Combined Science";

export const courses: Course[] = [
  // ---------------- National University of Lesotho ----------------
  course("nul", "bsc-general", "Bachelor of Science (General)", "Science and Technology", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C"), SCI("C")]), ["Mathematics", SCI_KEY, "Biology"], ["science"]),
  course("nul", "bsc-cs", "BSc in Computer Science", "Science and Technology", "Degree", 4,
    req(5, "C", [ENG_C, MATH("B"), PHYS("C")]), ["Mathematics", "Computer Studies", SCI_KEY], ["technology", "science"]),
  course("nul", "beng", "Bachelor of Engineering (Civil / Electrical)", "Engineering", "Degree", 5,
    req(5, "C", [ENG_C, MATH("B"), PHYS("B")], 34), ["Mathematics", "Additional Mathematics", SCI_KEY], ["engineering"]),
  course("nul", "bsc-nursing", "BSc in Nursing", "Health Sciences", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C"), BIO("C"), PHYS("C")]), [BIO_KEY, SCI_KEY, "English Language"], ["health"]),
  course("nul", "bpharm", "Bachelor of Pharmacy", "Health Sciences", "Degree", 4,
    req(5, "C", [ENG_C, MATH("B"), BIO("B"), PHYS("B")], 36), [SCI_KEY, BIO_KEY, "Mathematics"], ["health", "science"]),
  course("nul", "bcom", "Bachelor of Commerce (Accounting)", "Economic and Management Sciences", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C"), COMM("C")]), ["Accounting", "Mathematics", "Economics"], ["business"]),
  course("nul", "ba-econ", "BA in Economics", "Social Sciences", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C")]), ["Mathematics", "Economics", "English Language"], ["business", "social-sciences"]),
  course("nul", "llb", "Bachelor of Laws (LLB)", "Law", "Degree", 5,
    req(5, "C", [{ subject: "English Language", minGrade: "B" }]), ["English Language", "History", "Literature in English"], ["law"]),
  course("nul", "ba-humanities", "Bachelor of Arts (Humanities)", "Humanities", "Degree", 4,
    req(5, "C", [ENG_C]), ["English Language", "Sesotho", "History|Literature in English"], ["humanities"]),
  course("nul", "ba-media", "BA in Journalism and Media Studies", "Humanities", "Degree", 4,
    req(5, "C", [ENG_C]), ["English Language", "Literature in English"], ["media", "humanities"]),
  course("nul", "bss", "Bachelor of Social Sciences", "Social Sciences", "Degree", 4,
    req(5, "C", [ENG_C]), ["English Language", "Development Studies|Geography", "History"], ["social-sciences"]),
  course("nul", "bed-sci", "BEd in Science Education", "Education", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C"), SCI("C")]), ["Mathematics", SCI_KEY, BIO_KEY], ["education", "science"]),
  course("nul", "bsc-agric", "BSc in Agriculture", "Agriculture", "Degree", 4,
    req(5, "C", [ENG_C, SCI("C"), { subject: ["Mathematics", "Agriculture"], minGrade: "C" }]), ["Agriculture", BIO_KEY, "Mathematics"], ["agriculture", "science"]),

  // ---------------- Limkokwing ----------------
  course("luct", "ba-graphic", "BA (Hons) in Graphic Design", "Design Innovation", "Degree", 3,
    req(5, "C", [ENG_C]), ["Art and Design", "Design and Technology"], ["arts-design", "media"]),
  course("luct", "dip-graphic", "Diploma in Graphic Design", "Design Innovation", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Art and Design"], ["arts-design"]),
  course("luct", "bsc-it", "BSc (Hons) in Information Technology", "Information and Communication Technology", "Degree", 3,
    req(5, "C", [ENG_C, MATH("C")]), ["Mathematics", "Computer Studies"], ["technology"]),
  course("luct", "dip-it", "Diploma in Information Technology", "Information and Communication Technology", "Diploma", 2,
    req(4, "D", [ENG_D, MATH("D")]), ["Mathematics", "Computer Studies"], ["technology"]),
  course("luct", "dip-tv", "Diploma in Television and Film Production", "Communication, Media and Broadcasting", "Diploma", 2,
    req(4, "D", [ENG_D]), ["English Language", "Art and Design"], ["media", "arts-design"]),
  course("luct", "dip-fashion", "Diploma in Fashion and Apparel Design", "Design Innovation", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Fashion and Fabrics", "Art and Design"], ["arts-design"]),
  course("luct", "ba-business", "BA (Hons) in International Business", "Business and Globalisation", "Degree", 3,
    req(5, "C", [ENG_C]), ["Business Studies", "Economics", "Accounting"], ["business"]),
  course("luct", "dip-tourism", "Diploma in Tourism Management", "Business and Globalisation", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Travel and Tourism", "Geography"], ["hospitality-tourism", "business"]),

  // ---------------- Lerotholi Polytechnic ----------------
  course("lp", "dip-civil", "Diploma in Civil Engineering", "Engineering and Technology", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C"), PHYS("C")]), ["Mathematics", SCI_KEY, "Design and Technology"], ["engineering"]),
  course("lp", "dip-electrical", "Diploma in Electrical Engineering", "Engineering and Technology", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C"), PHYS("C")]), ["Mathematics", SCI_KEY], ["engineering"]),
  course("lp", "dip-mechanical", "Diploma in Mechanical Engineering", "Engineering and Technology", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C"), PHYS("C")]), ["Mathematics", SCI_KEY, "Design and Technology"], ["engineering"]),
  course("lp", "dip-architecture", "Diploma in Architectural Technology", "Built Environment", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C")]), ["Mathematics", "Art and Design|Design and Technology"], ["engineering", "arts-design"]),
  course("lp", "dip-ict", "Diploma in Information and Communication Technology", "Engineering and Technology", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C")]), ["Mathematics", "Computer Studies"], ["technology"]),
  course("lp", "dip-business", "Diploma in Business Management", "Business Studies", "Diploma", 3,
    req(5, "C", [ENG_C]), ["Business Studies", "Accounting", "Mathematics"], ["business"]),
  course("lp", "cert-trades", "Certificate in Building Trades", "Built Environment", "Certificate", 2,
    req(3, "E", [ENG_D]), ["Design and Technology", "Mathematics"], ["engineering"],
    "Trade programmes (bricklaying, carpentry, plumbing) may accept lower grades."),

  // ---------------- Botho ----------------
  course("botho", "bsc-computing", "BSc (Hons) in Computing", "Computing", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C")]), ["Mathematics", "Computer Studies"], ["technology"]),
  course("botho", "bacc", "Bachelor of Accounting", "Accounting and Finance", "Degree", 4,
    req(5, "C", [ENG_C, MATH("C")]), ["Accounting", "Mathematics"], ["business"]),
  course("botho", "dip-business", "Diploma in Business Management", "Business", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Business Studies", "Accounting"], ["business"]),
  course("botho", "dip-hospitality", "Diploma in Hospitality Management", "Hospitality and Tourism", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Food and Nutrition", "Travel and Tourism"], ["hospitality-tourism"]),

  // ---------------- Lesotho College of Education ----------------
  course("lce", "dip-primary", "Diploma in Education (Primary)", "Education", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("D")]), ["English Language", "Sesotho", "Mathematics"], ["education"]),
  course("lce", "dip-secondary", "Diploma in Education (Secondary)", "Education", "Diploma", 3,
    req(5, "C", [ENG_C]), ["English Language", "Mathematics", SCI_KEY], ["education"]),
  course("lce", "dip-ecce", "Diploma in Early Childhood Care and Education", "Education", "Diploma", 3,
    req(4, "C", [ENG_C]), ["English Language", "Sesotho"], ["education"]),

  // ---------------- Lesotho Agricultural College ----------------
  course("lac", "dip-agric", "Diploma in Agriculture", "Agriculture", "Diploma", 3,
    req(4, "C", [ENG_C, SCI("C")]), ["Agriculture", BIO_KEY], ["agriculture"]),
  course("lac", "dip-animal", "Diploma in Animal Production", "Agriculture", "Diploma", 3,
    req(4, "C", [ENG_C, BIO("C")]), ["Agriculture", BIO_KEY], ["agriculture", "science"]),
  course("lac", "cert-agric", "Certificate in Agriculture", "Agriculture", "Certificate", 2,
    req(3, "D", [ENG_D]), ["Agriculture"], ["agriculture"]),
  course("lac", "dip-forestry", "Diploma in Forestry and Range Management", "Agriculture", "Diploma", 3,
    req(4, "C", [ENG_C, SCI("C")]), ["Agriculture", "Geography", BIO_KEY], ["agriculture", "science"]),

  // ---------------- National Health Training College ----------------
  course("nhtc", "dip-nursing", "Diploma in General Nursing", "Nursing", "Diploma", 3,
    req(5, "C", [ENG_C, BIO("C"), MATH("D")]), [BIO_KEY, "English Language"], ["health"]),
  course("nhtc", "dip-pharmacy", "Diploma in Pharmacy Technology", "Pharmacy", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C"), PHYS("C"), BIO("C")]), [SCI_KEY, BIO_KEY, "Mathematics"], ["health", "science"]),
  course("nhtc", "dip-lab", "Diploma in Medical Laboratory Sciences", "Laboratory Sciences", "Diploma", 3,
    req(5, "C", [ENG_C, MATH("C"), PHYS("C"), BIO("C")]), [BIO_KEY, SCI_KEY], ["health", "science"]),
  course("nhtc", "dip-env-health", "Diploma in Environmental Health", "Environmental Health", "Diploma", 3,
    req(5, "C", [ENG_C, SCI("C")]), [BIO_KEY, "Geography"], ["health", "science"]),

  // ---------------- IDM ----------------
  course("idm", "dip-mgmt", "Diploma in Business Management", "Management", "Diploma", 2,
    req(4, "D", [ENG_D]), ["Business Studies", "Accounting"], ["business"]),
  course("idm", "cert-it", "Certificate in Information Technology", "Information Systems", "Certificate", 1,
    req(3, "D", [ENG_D]), ["Computer Studies", "Mathematics"], ["technology"]),
  course("idm", "dip-hr", "Diploma in Human Resource Management", "Management", "Diploma", 2,
    req(4, "D", [ENG_D]), ["English Language", "Business Studies"], ["business", "social-sciences"]),

  // ---------------- CAS ----------------
  course("cas", "dip-acc", "Diploma in Accounting", "Accounting", "Diploma", 2,
    req(5, "C", [ENG_C, MATH("C")]), ["Accounting", "Mathematics"], ["business"]),
  course("cas", "cat", "Accounting Technician Certificate", "Accounting", "Certificate", 1,
    req(4, "D", [ENG_D, MATH("D")]), ["Accounting", "Mathematics"], ["business"]),

  // ---------------- Nursing colleges ----------------
  course("mac", "dip-nursing", "Diploma in General Nursing and Midwifery", "Nursing", "Diploma", 3,
    req(5, "C", [ENG_C, BIO("C")]), [BIO_KEY, "English Language"], ["health"]),
  course("scott", "dip-nursing", "Diploma in General Nursing", "Nursing", "Diploma", 3,
    req(5, "C", [ENG_C, BIO("C")]), [BIO_KEY, "English Language"], ["health"]),
];

export function coursesForInstitution(institutionId: string): Course[] {
  return courses.filter((c) => c.institutionId === institutionId);
}
