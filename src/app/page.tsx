import { institutions } from "@data/institutions";
import { courses } from "@data/courses";
import { scholarships } from "@data/scholarships";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { UniversityCarousel } from "@/components/home/UniversityCarousel";
import { ScholarshipsHighlight } from "@/components/home/ScholarshipsHighlight";
import { AdvisorPreview } from "@/components/home/AdvisorPreview";
import { Testimonials } from "@/components/home/Testimonials";

export default function HomePage() {
  const stats = [
    { value: institutions.length, label: "institutions", href: "/universities" },
    { value: courses.length, label: "courses", href: "/results" },
    { value: scholarships.length, label: "scholarships", href: "/scholarships" },
  ];
  return (
    <>
      <Hero stats={stats} />
      <HowItWorks />
      <UniversityCarousel />
      <ScholarshipsHighlight />
      <AdvisorPreview />
      <Testimonials />
    </>
  );
}
