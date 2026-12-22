import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInstitution, institutions } from "@data/institutions";
import { coursesForInstitution } from "@data/courses";
import { images, institutionVisual } from "@/config/images";
import { InstitutionCover } from "@/components/InstitutionCover";
import { CourseFinePrint, CourseMeta, requirementSummary } from "@/components/CourseCard";
import { Card, Container, VerifyBadge } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { CourseStatus } from "./CourseStatus";

export function generateStaticParams() {
  return institutions.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: PageProps<"/universities/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getInstitution(id)?.name ?? "Not found" };
}

export default function UniversityPage({ params }: PageProps<"/universities/[id]">) {
  return (
    <Suspense fallback={<Container className="py-20 text-muted">Loading…</Container>}>
      <UniversityDetail params={params} />
    </Suspense>
  );
}

async function UniversityDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inst = getInstitution(id);
  if (!inst) notFound();
  const list = coursesForInstitution(inst.id);
  const faculties = [...new Set(list.map((c) => c.faculty))];
  const visual = institutionVisual(inst);
  const photo = visual.kind === "photo" ? visual.image : null;
  // Without a campus photo, a Lesotho landscape sets the mood and the logo/initials identify the school.
  const backdrop = photo ?? images.mountainsLake;

  return (
    <>
      <section className="relative isolate -mt-16 overflow-hidden pt-16 text-white">
        <Image src={backdrop.src} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-gradient-to-t ${
            photo ? "from-brand-950 via-brand-950/75 to-brand-950/30" : "from-brand-950 via-brand-950/85 to-brand-800/60"
          }`}
        />
        <Container className="flex flex-col gap-8 pb-12 pt-16 sm:pb-16 sm:pt-24 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <Link href="/universities" className="text-sm font-semibold text-white/85 hover:text-white hover:underline">
              ← All universities
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-800">{inst.type}</span>
              <VerifyBadge show={inst.verify} />
            </div>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">{inst.name}</h1>
            <p className="mt-2 text-white/80">{inst.location}</p>
            <p className="mt-4 max-w-2xl text-lg text-white/90">{inst.description}</p>
            {photo && (
              <p className="mt-6 text-xs text-white/70">
                Photo:{" "}
                <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                  {photo.credit}
                </a>
                {photo.license && (
                  <>
                    ,{" "}
                    <a href={photo.license.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                      {photo.license.name}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
          {!photo && (
            <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-[2rem] shadow-[0_0_60px_rgb(251_191_36/0.35)] ring-1 ring-white/20 sm:h-52 sm:w-52">
              <InstitutionCover institution={inst} sizes="208px" size="lg" decorative={false} priority />
            </div>
          )}
        </Container>
      </section>

      <Container className="space-y-12 pt-10">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <h2 className="font-display font-bold text-fg">Contact</h2>
            <div className="mt-2 space-y-1 text-sm text-muted">
              {inst.website ? (
                <a href={inst.website} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-link underline">
                  {inst.website.replace(/^https?:\/\//, "")}
                </a>
              ) : (
                <p>Website not yet confirmed</p>
              )}
              {inst.contacts.phone && <p>Phone: {inst.contacts.phone}</p>}
              {inst.contacts.email && <p>Email: {inst.contacts.email}</p>}
              {inst.contacts.address && <p>{inst.contacts.address}</p>}
            </div>
          </Card>
          <Card>
            <h2 className="font-display font-bold text-fg">Applications</h2>
            {(inst.applicationDates.opens || inst.applicationDates.closes) && (
              <p className="mt-2 text-sm text-fg">
                {inst.applicationDates.opens && <>Opens: {inst.applicationDates.opens}. </>}
                {inst.applicationDates.closes && <>Closes: {inst.applicationDates.closes}.</>}
              </p>
            )}
            <p className="mt-2 text-sm text-muted">{inst.applicationDates.note}</p>
          </Card>
          <Card>
            <h2 className="font-display font-bold text-fg">Fees</h2>
            <p className="mt-2 text-sm text-fg">{inst.fees.summary}</p>
            {inst.fees.note && <p className="mt-1 text-sm text-muted">{inst.fees.note}</p>}
          </Card>
        </div>

        <section aria-labelledby="courses">
          <h2 id="courses" className="font-display text-3xl font-extrabold text-fg">
            Courses for school leavers <span className="text-muted">({list.length})</span>
          </h2>
          {list.length > 0 && (
            <p className="mt-2 text-muted">
              Programmes you can enter straight from LGCSE, with the entry requirements the institution publishes. If you
              have entered your results, each course shows whether you qualify.
            </p>
          )}
          {inst.programmesNote && (
            <Card className="mt-4 border-amber-300/60 bg-amber-50/60 dark:border-amber-400/25 dark:bg-amber-400/5">
              <p className="text-sm text-fg">{inst.programmesNote}</p>
            </Card>
          )}
          {faculties.map((f) => (
            <Reveal key={f} className="mt-8">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-sun-300">{f}</h3>
              <ul className="space-y-3">
                {list
                  .filter((c) => c.faculty === f)
                  .map((c) => (
                    <li key={c.id} className="rounded-2xl border border-line bg-surface p-5 transition hover:border-brand-500/50">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="font-bold text-fg">{c.name}</h4>
                        <CourseStatus course={c} />
                      </div>
                      <CourseMeta course={c} />
                      <p className="mt-3 text-sm text-muted">
                        <span className="font-semibold text-fg">Entry requirements: </span>
                        {requirementSummary(c)}
                      </p>
                      <CourseFinePrint course={c} />
                    </li>
                  ))}
              </ul>
            </Reveal>
          ))}
        </section>

        {inst.sources.length > 0 && (
          <section aria-labelledby="sources" className="text-sm text-muted">
            <h2 id="sources" className="font-semibold text-fg">
              Where this information comes from
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {inst.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2">Last checked December 2026. Requirements change every year — always confirm with the institution.</p>
          </section>
        )}
      </Container>
    </>
  );
}
