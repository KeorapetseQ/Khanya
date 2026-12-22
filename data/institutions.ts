import type { Institution } from "@/lib/types";

/**
 * Institutions, with details taken from their official prospectuses and websites (see `sources`).
 * Last checked: December 2026. `verify: true` = details could not be confirmed from an official source.
 */
export const institutions: Institution[] = [
  {
    id: "nul",
    name: "National University of Lesotho",
    shortName: "NUL",
    type: "University",
    location: "Roma, Maseru District",
    website: "https://www.nul.ls",
    contacts: { phone: "+266 2234 0601 (ext. 3808 / 3809 / 3846)", email: "admissions@nul.ls", address: "Admissions Secretary, P.O. Roma 180" },
    applicationDates: {
      opens: "18 December 2026 (2027/2028 intake)",
      closes: "Thursday, 18 March 2027",
      note: "Applications are online only — no manual applications. You need proof of payment of the application fee, two academic reference forms (from nul.ls) stamped by your school, certified copies of your results, a certified copy of your ID or passport, and an active personal email address.",
    },
    fees: {
      summary: "Application fee: M500 (local), M650 (international), paid into Standard Lesotho Bank 9080001407356",
      note: "Most local students are funded by the NMDS loan bursary, which has used a quota system since 2010. Tuition is in NUL's fee-structure circular on nul.ls.",
    },
    description:
      "Lesotho's national university, in Roma, with seven faculties — Agriculture, Education, Health Sciences, Humanities, Law, Science and Technology, and Social Sciences — and the Institute of Extra-Mural Studies (part-time programmes).",
    sources: [
      { label: "NUL Undergraduate Prospectus 2027/2028", url: "https://nul.ls/download/prospectus-2027-2028/" },
      { label: "NUL Public Notice: 2027/2028 undergraduate applications (18 Dec 2026)", url: "https://nul.ls/download/2027-2028-applications-notice/" },
      { label: "NUL Application Requirements 2027/2028", url: "https://nul.ls/download/application-requirements-2027-2028/" },
      { label: "nul.ls", url: "https://www.nul.ls" },
    ],
    verify: false,
  },
  {
    id: "luct",
    name: "Limkokwing University of Creative Technology (Lesotho)",
    shortName: "Limkokwing",
    type: "University",
    location: "Maseru",
    website: "https://limkokwing.net/lesotho-home",
    contacts: { email: "registry@limkokwing.ac.ls" },
    applicationDates: { note: "No application dates are published online. Contact the Registry for the next intake." },
    fees: { summary: "Not published online" },
    description:
      "Private university. Its Lesotho campus offers diplomas and degrees in communication and media, business, tourism and hospitality, design, fashion, ICT and architecture.",
    programmesNote:
      "Programme names come from Limkokwing's Lesotho website. Entry requirements and durations are not published online, so Khanya can't check whether you qualify — contact the Registry.",
    sources: [{ label: "Limkokwing Lesotho website", url: "https://limkokwing.net/lesotho-home" }],
    verify: false,
  },
  {
    id: "lp",
    name: "Lerotholi Polytechnic",
    shortName: "LP",
    type: "Polytechnic",
    location: "Maseru",
    website: "https://www.lp.ac.ls",
    contacts: { phone: "+266 2232 2851", email: "admissions@lp.ac.ls", address: "P.O. Box 16, Maseru 100" },
    applicationDates: {
      closes: "Not yet announced for 2027/2028 (last intake closed 31 March 2026)",
      note: "LP had not published a 2027 prospectus as of 22 December 2026 — the 2026 one appeared in late January 2026, so check lp.ac.ls in January. Under the 2026 rules you apply BOTH online (lp.academiaerp.com/signup) AND with the paper form from lp.ac.ls or the campus — applications on only one platform are not considered. The academic year starts in July/August.",
    },
    fees: {
      summary: "Application fee M330 · Registration M760 (new students)",
      note: "Tuition per year (2026): degrees M40,491.93; engineering technician and commercial diplomas M20,670; Hospitality/Tourism M26,748; certificates M20,670.",
    },
    description:
      "Lesotho's main polytechnic: four schools (Enterprise and Management; Engineering and Technology; the Built Environment; the Artisan Training Institute) offering 23 full-time programmes.",
    sources: [
      { label: "Lerotholi Polytechnic Prospectus 2026", url: "https://www.lp.ac.ls/wp-content/uploads/2026/01/2026-LP-PROSPECTUS.pdf" },
      { label: "Prospectus 2023/2024 (contacts)", url: "https://www.lp.ac.ls/wp-content/uploads/2023/02/2023_LP_PROSPECTUS.pdf" },
    ],
    verify: false,
  },
  {
    id: "botho",
    name: "Botho University Lesotho",
    shortName: "Botho",
    type: "University",
    location: "Maseru",
    website: "https://www.bothouniversity.com",
    contacts: {},
    applicationDates: { note: "Not available online — contact Botho University's Lesotho campus." },
    fees: { summary: "Not available online" },
    description: "Private university with campuses in Botswana and other countries, including Lesotho.",
    programmesNote:
      "Botho's website could not be read, so Khanya has no programme list or entry requirements for the Lesotho campus yet. Contact Botho directly.",
    sources: [{ label: "bothouniversity.com", url: "https://www.bothouniversity.com" }],
    verify: true,
  },
  {
    id: "lce",
    name: "Lesotho College of Education",
    shortName: "LCE",
    type: "College",
    location: "Maseru",
    website: "https://www.lce.ac.ls",
    contacts: { phone: "+266 2231 2721 · WhatsApp 5922 7059", email: "admissions@lce.ac.ls" },
    applicationDates: { note: "No application dates are published on the website. Contact LCE admissions." },
    fees: {
      summary: "Published as PDFs on lce.ac.ls",
      note: "LCE publishes separate 2026/27 fee structures for diploma and bachelor programmes on its 'Study at LCE' page.",
    },
    description:
      "Lesotho's teacher-training college: B.Ed. degrees in Primary and in Preschool & Foundation Phase education, Diplomas in Education, and open and distance learning programmes.",
    sources: [
      { label: "LCE Programmes Brochure 2026", url: "https://www.lce.ac.ls/Docs/2026/Brochure%20LCE.pdf" },
      { label: "lce.ac.ls", url: "https://www.lce.ac.ls" },
    ],
    verify: false,
  },
  {
    id: "lac",
    name: "Lesotho Agricultural College",
    shortName: "LAC",
    type: "College",
    location: "Maseru",
    website: "",
    contacts: {},
    applicationDates: { note: "Not available online — contact the college." },
    fees: { summary: "Not available online" },
    description:
      "Government agricultural college under the Ministry of Agriculture, Food Security and Nutrition. In September 2023 the Ministry said LAC had reopened first-year applications after pausing them because the college did not yet meet Council on Higher Education (CHE) accreditation requirements. NUL's 2024/2025 prospectus noted a Diploma in Agricultural Education offered jointly with LAC.",
    programmesNote: "No official website or prospectus was found online, so Khanya can't list LAC's programmes yet. Contact the college directly.",
    sources: [
      { label: "LENA (Lesotho News Agency), 6 Sep 2023: applications reopened", url: "https://www.lena.gov.ls/efforts-to-resuscitated-lac-underway/" },
      { label: "NUL Undergraduate Prospectus 2024/2025 (joint diploma)", url: "https://www.nul.ls/wp-content/uploads/2024/02/Printable-Undergraduate-PROSPECTUS-2024-2025.pdf" },
    ],
    verify: true,
  },
  {
    id: "nhtc",
    name: "National Health Training College",
    shortName: "NHTC",
    type: "College",
    location: "Botsabelo, Lepereng, Maseru",
    website: "https://www.nhtc.ac.ls",
    contacts: { phone: "+266 2221 4500", email: "nhtc.admin@org.ls", address: "Private Bag A189, Maseru 100" },
    applicationDates: { note: "No dates are published — NHTC asks applicants to confirm the current intake calendar with Admissions." },
    fees: { summary: "Application fee: M200 (national applicants), M400 (international)" },
    description:
      "Ministry of Health college training nurses, nursing assistants, pharmacy technicians, laboratory scientists, environmental health officers, dental therapists and auxiliary social workers.",
    sources: [
      { label: "NHTC admissions page", url: "https://www.nhtc.ac.ls/admissions" },
      { label: "NHTC programmes", url: "https://www.nhtc.ac.ls/programmes" },
    ],
    verify: false,
  },
  {
    id: "idm",
    name: "Institute of Development Management (Lesotho)",
    shortName: "IDM",
    type: "Institute",
    location: "Maseru",
    website: "https://www.idmbls.com/lesotho-campus",
    contacts: { phone: "+266 2231 2868", email: "admissions@idmbls.ac.ls" },
    applicationDates: { note: "Apply with the online form on idmbls.com (choose 'Lesotho Campus'). No current dates are published." },
    fees: { summary: "Not published online" },
    description:
      "Regional institute with campuses in Botswana, Lesotho and Eswatini, offering certificates, diplomas and degrees in management, accounting, IT, public health and more.",
    programmesNote:
      "IDM lists programmes for all its campuses together and its per-course entry requirements could not be read, so Khanya doesn't list IDM programmes yet. See IDM's Lesotho campus page.",
    sources: [{ label: "IDM Lesotho campus page", url: "https://www.idmbls.com/lesotho-campus" }],
    verify: false,
  },
  {
    id: "cas",
    name: "Centre for Accounting Studies",
    shortName: "CAS",
    type: "Institute",
    location: "Maseru",
    website: "https://cas.ac.ls",
    contacts: { phone: "+266 2231 4257", email: "info@cas.ac.ls" },
    applicationDates: {
      opens: "February",
      closes: "March",
      note: "BAFS applications run February to March each year (classes start in July). The CAT certificate starts in January and June.",
    },
    fees: { summary: "Not published online" },
    description: "Accounting college offering the Bachelor of Arts in Financial Services (BAFS), the CAT certificate, and professional ACCA, CIMA and CIPFA programmes.",
    sources: [
      { label: "CAS — BAFS page", url: "https://cas.ac.ls/bachelor-of-arts-in-financial-services-bafs/" },
      { label: "CAS programme list", url: "https://cas.ac.ls/cas-program-list/" },
    ],
    verify: false,
  },
  {
    id: "mac",
    name: "Maluti Adventist College",
    shortName: "Maluti",
    type: "College",
    location: "Mapoteng, Berea District",
    website: "",
    contacts: {},
    applicationDates: { note: "Not available online — contact the college." },
    fees: { summary: "Not available online" },
    description: "College in Mapoteng.",
    programmesNote: "No official website or prospectus was found online, so Khanya can't list programmes yet. Contact the college directly.",
    sources: [],
    verify: true,
  },
  {
    id: "scott",
    name: "Scott College of Nursing",
    shortName: "Scott",
    type: "College",
    location: "Morija, Maseru District",
    website: "",
    contacts: {},
    applicationDates: { note: "Not available online — contact the college." },
    fees: { summary: "Not available online" },
    description: "Nursing college in Morija.",
    programmesNote: "No official website or prospectus was found online, so Khanya can't list programmes yet. Contact the college directly.",
    sources: [],
    verify: true,
  },
];

export function getInstitution(id: string): Institution | undefined {
  return institutions.find((i) => i.id === id);
}
