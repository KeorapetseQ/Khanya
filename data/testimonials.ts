/**
 * SAMPLE quotes only. These are not from real students.
 * Replace them with real quotes (with the student's permission) and set `sample: false`.
 */
export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
  sample: boolean;
}

export const testimonials: Testimonial[] = [
  {
    quote: "I didn't know which courses my grades could get me into. In two minutes I had a list, and I could see that one better Maths grade would open up engineering.",
    name: "Example student",
    detail: "LGCSE graduate, Maseru",
    sample: true,
  },
  {
    quote: "The AI Advisor explained the NMDS bursary in simple words and told me what to prepare before applying.",
    name: "Example student",
    detail: "LGCSE graduate, Leribe",
    sample: true,
  },
  {
    quote: "Seeing all the colleges in one place helped me and my parents plan. Now I know my options beyond one university.",
    name: "Example student",
    detail: "LGCSE graduate, Mohale's Hoek",
    sample: true,
  },
];
