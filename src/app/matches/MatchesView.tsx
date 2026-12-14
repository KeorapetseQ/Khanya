"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { institutions } from "@data/institutions";
import { scholarships } from "@data/scholarships";
import { matchBursaries } from "@/lib/bursaries";
import { BursaryMatchCard } from "@/components/BursaryMatch";
import { TOP_N } from "@/config/grades";
import { groupByInstitution } from "@/lib/eligibility";
import { computeMatches } from "@/lib/matches";
import { topCourses } from "@/lib/ranking";
import { useStudentProfile } from "@/lib/storage";
import { interestLabel } from "@/lib/interests";
import type { QualificationType, StudentProfile } from "@/lib/types";
import { AlmostRow, EligibleRow, TopMatchCard } from "@/components/CourseCard";
import { ButtonLink, Card, Container, PageTitle, selectClass } from "@/components/ui";
import { Reveal } from "@/components/motion";

export function MatchesView() {
  const profile = useStudentProfile();
  if (profile === null) return <Calculating />;
  if (profile.results.length === 0) {
    return (
      <Container>
        <PageTitle eyebrow="My matches" title="Let's find your courses" />
        <Card className="text-center">
          <p className="font-display text-xl font-bold text-fg">You have not entered your results yet.</p>
          <p className="mt-2 text-muted">Add your LGCSE subjects and grades to see the courses you qualify for.</p>
          <div className="mt-6">
            <ButtonLink href="/results" variant="sun">
              Enter my results
            </ButtonLink>
          </div>
        </Card>
      </Container>
    );
  }
  return <WithLoader profile={profile} />;
}

/** Short "calculating" moment so the result feels considered; skipped for reduced motion. */
function WithLoader({ profile }: { profile: StudentProfile }) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const id = window.setTimeout(() => setReady(true), 1100);
    return () => clearTimeout(id);
  }, [reduce]);
  if (reduce) return <Matches profile={profile} />;
  return (
    <AnimatePresence mode="wait">
      {ready ? (
        <motion.div key="m" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Matches profile={profile} />
        </motion.div>
      ) : (
        <motion.div key="l" exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
          <Calculating />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Calculating() {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <div aria-hidden="true" className="relative h-28 w-28">
        <motion.span
          className="absolute inset-0 rounded-full bg-sun-400/40 blur-xl"
          animate={{ scale: [1, 1.35, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.span
          className="absolute inset-3 rounded-full border-4 border-sun-400/30 border-t-sun-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
        <span className="absolute inset-8 rounded-full bg-gradient-to-br from-sun-200 via-sun-400 to-ember-500" />
      </div>
      <div>
        <p className="font-display text-2xl font-extrabold text-fg">Finding your matches…</p>
        <p className="mt-1 text-muted">Checking your grades against every course</p>
      </div>
    </div>
  );
}

function Matches({ profile }: { profile: StudentProfile }) {
  const { ranked, almost } = useMemo(() => computeMatches(profile), [profile]);
  const bursaryMatches = useMemo(() => matchBursaries(profile, scholarships, ranked.length), [profile, ranked.length]);
  const goodBursaries = bursaryMatches.filter((m) => m.status === "likely" || m.status === "possible");
  const closeBursaries = bursaryMatches.filter((m) => m.status === "notYet");
  const top = topCourses(ranked, TOP_N);

  const [institution, setInstitution] = useState("");
  const [faculty, setFaculty] = useState("");
  const [qualification, setQualification] = useState<QualificationType | "">("");

  const faculties = useMemo(() => [...new Set(ranked.map((r) => r.course.faculty))].sort(), [ranked]);
  const filtered = ranked.filter(
    (r) =>
      (!institution || r.course.institutionId === institution) &&
      (!faculty || r.course.faculty === faculty) &&
      (!qualification || r.course.qualification === qualification),
  );
  const groups = groupByInstitution(filtered, institutions);
  const almostGroups = groupByInstitution(almost, institutions);

  return (
    <Container className="space-y-16">
      <div>
        <PageTitle
          eyebrow="My matches"
          title={
            <>
              You qualify for <span className="text-sunrise">{ranked.length}</span> {ranked.length === 1 ? "course" : "courses"}
            </>
          }
          intro={
            <>
              {almost.length > 0 && (
                <>
                  …and you are close to <strong className="text-fg">{almost.length}</strong> more.{" "}
                </>
              )}
              <Link href="/results" className="font-semibold text-link underline">
                Edit my results
              </Link>
            </>
          }
        />

        <Card className="bg-surface-2">
          <h2 className="text-sm font-bold text-fg">Your results</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {profile.results.map((r) => (
              <li key={r.subject} className="rounded-full bg-surface px-3 py-1 text-muted ring-1 ring-line">
                {r.subject}: <strong className="text-fg">{r.grade}</strong>
              </li>
            ))}
          </ul>
          {profile.interests.length > 0 && (
            <p className="mt-3 text-sm text-muted">Interests: {profile.interests.map(interestLabel).join(", ")}</p>
          )}
        </Card>
      </div>

      {top.length > 0 ? (
        <section aria-labelledby="top">
          <h2 id="top" className="font-display text-3xl font-extrabold text-fg">
            Your top {top.length} {top.length === 1 ? "match" : "matches"}
          </h2>
          <p className="mt-2 text-muted">
            Ranked by how far you exceed the requirements, your grades in the key subjects
            {profile.interests.length > 0 ? ", and your interests" : ""}.
          </p>
          <motion.ol
            className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
          >
            {top.map((m, i) => (
              <motion.li
                key={m.course.id}
                className={i === 0 ? "sm:col-span-2 lg:col-span-1" : ""}
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 30 },
                  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 20 } },
                }}
              >
                <TopMatchCard match={m} rank={i + 1} />
              </motion.li>
            ))}
          </motion.ol>
          <div className="mt-6">
            <ButtonLink href="/advisor" variant="secondary">
              Ask the AI Advisor about these <span aria-hidden="true">→</span>
            </ButtonLink>
          </div>
        </section>
      ) : (
        <Card>
          <p className="text-fg">
            We did not find a course you fully qualify for yet. Look at the <strong>almost eligible</strong> list below,
            and talk to the AI Advisor about your options (such as rewriting a subject or a certificate course first).
          </p>
        </Card>
      )}

      <Reveal as="section">
        <h2 id="bursaries" className="font-display text-3xl font-extrabold text-fg">
          Bursaries you may qualify for
        </h2>
        <p className="mt-2 text-muted">
          Based on your grades{profile.interests.length > 0 ? " and interests" : ""}. Khanya can&apos;t check things like
          your age or family income — each card lists what else you need.
        </p>
        {goodBursaries.length > 0 ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goodBursaries.map((m) => (
              <li key={m.scholarship.id}>
                <BursaryMatchCard match={m} />
              </li>
            ))}
          </ul>
        ) : (
          <Card className="mt-6">
            <p className="text-fg">No bursary matches your grades yet. Look at the ones you are close to below.</p>
          </Card>
        )}
        {closeBursaries.length > 0 && (
          <details className="mt-4 rounded-2xl border border-line bg-surface p-4">
            <summary className="cursor-pointer font-semibold text-fg">
              Close, but your grades are not there yet ({closeBursaries.length})
            </summary>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {closeBursaries.map((m) => (
                <li key={m.scholarship.id}>
                  <BursaryMatchCard match={m} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </Reveal>

      {ranked.length > 0 && (
        <Reveal as="section">
          <h2 id="all" className="font-display text-3xl font-extrabold text-fg">
            All courses you qualify for
          </h2>
          <div className="glass mt-6 grid gap-3 rounded-3xl border border-line p-4 sm:grid-cols-3">
            <Filter label="Institution" value={institution} onChange={setInstitution}>
              <option value="">All institutions</option>
              {institutions
                .filter((i) => ranked.some((r) => r.course.institutionId === i.id))
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.shortName} — {i.name}
                  </option>
                ))}
            </Filter>
            <Filter label="Faculty" value={faculty} onChange={setFaculty}>
              <option value="">All faculties</option>
              {faculties.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Filter>
            <Filter label="Qualification" value={qualification} onChange={(v) => setQualification(v as QualificationType | "")}>
              <option value="">All qualifications</option>
              <option value="Degree">Degree</option>
              <option value="Diploma">Diploma</option>
              <option value="Certificate">Certificate</option>
            </Filter>
          </div>
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            Showing {filtered.length} of {ranked.length}
          </p>
          <div className="mt-6 space-y-10">
            {groups.map((g) => (
              <div key={g.institution.id}>
                <h3 className="mb-4 font-display text-xl font-bold text-fg">
                  <Link href={`/universities/${g.institution.id}`} className="hover:underline">
                    {g.institution.name}
                  </Link>{" "}
                  <span className="text-sm font-normal text-muted">({g.items.length})</span>
                </h3>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {g.items.map((m) => (
                    <EligibleRow key={m.course.id} match={m} />
                  ))}
                </ul>
              </div>
            ))}
            {groups.length === 0 && <p className="text-muted">No courses match these filters.</p>}
          </div>
        </Reveal>
      )}

      {almost.length > 0 && (
        <Reveal as="section">
          <h2 id="almost" className="font-display text-3xl font-extrabold text-fg">
            Almost eligible
          </h2>
          <p className="mt-2 text-muted">
            You are close to these courses. A better grade in one subject (for example by rewriting) could open them up.
          </p>
          <Link
            href="/what-if"
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sun-300 to-ember-500 px-5 py-3 font-bold text-brand-950 shadow-[0_8px_30px_var(--glow)] transition hover:-translate-y-0.5"
          >
            <span aria-hidden="true">✨</span> See what improving a grade would unlock
          </Link>
          <div className="mt-6 space-y-4">
            {almostGroups.map((g) => (
              <ul key={g.institution.id} className="grid gap-3 sm:grid-cols-2">
                {g.items.map((e) => (
                  <AlmostRow key={e.course.id} evaluation={e} />
                ))}
              </ul>
            ))}
          </div>
        </Reveal>
      )}
    </Container>
  );
}

function Filter({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-fg">
      {label}
      <select className={`${selectClass()} mt-1`} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}
