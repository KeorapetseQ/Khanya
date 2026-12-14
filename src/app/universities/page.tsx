import type { Metadata } from "next";
import Link from "next/link";
import { institutions } from "@data/institutions";
import { coursesForInstitution } from "@data/courses";
import { InstitutionCover } from "@/components/InstitutionCover";
import { Container, PageTitle, VerifyBadge } from "@/components/ui";
import { StaggerItem, StaggerList, TiltCard } from "@/components/motion";

export const metadata: Metadata = { title: "Universities and colleges" };

export default function UniversitiesPage() {
  return (
    <Container>
      <PageTitle
        eyebrow="Universities & colleges"
        title="Find your place to grow"
        intro="Tertiary institutions across Lesotho. Tap one to see its courses and whether you qualify."
      />
      <StaggerList className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {institutions.map((inst) => {
          const count = coursesForInstitution(inst.id).length;
          return (
            <StaggerItem key={inst.id}>
              <TiltCard>
                <Link
                  href={`/universities/${inst.id}`}
                  className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <InstitutionCover institution={inst} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                      <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-800">{inst.type}</span>
                      <span className="font-display text-sm font-bold text-white">{inst.shortName}</span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-2">
                      <VerifyBadge show={inst.verify} />
                    </div>
                    <h2 className="font-display text-lg font-bold leading-snug text-fg">{inst.name}</h2>
                    <p className="text-sm text-muted">{inst.location}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-muted">{inst.description}</p>
                    <p className="mt-auto pt-4 text-sm font-bold text-link">
                      {count} {count === 1 ? "course" : "courses"} <span aria-hidden="true">→</span>
                    </p>
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerList>
    </Container>
  );
}
