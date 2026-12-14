"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { getInstitution } from "@data/institutions";
import { scholarships } from "@data/scholarships";
import { LGCSE_SUBJECTS } from "@data/subjects";
import { GRADES, GRADE_POINTS, type Grade } from "@/config/grades";
import { useStudentProfile } from "@/lib/storage";
import { applyChanges, bestImprovements, compare, type Improvement } from "@/lib/whatif";
import { normaliseSubject } from "@/lib/eligibility";
import type { StudentProfile } from "@/lib/types";
import { ButtonLink, Card, PageTitle, selectClass } from "@/components/ui";

export function WhatIfView() {
  const profile = useStudentProfile();
  if (profile === null) return <p className="py-20 text-muted">Loading…</p>;
  if (profile.results.length === 0) {
    return (
      <>
        <PageTitle eyebrow="What if?" title="See what a better grade could unlock" />
        <Card className="text-center">
          <p className="font-display text-xl font-bold text-fg">Enter your results first.</p>
          <p className="mt-2 text-muted">Then you can test how improving a subject would change your options.</p>
          <div className="mt-6">
            <ButtonLink href="/results" variant="sun">
              Enter my results
            </ButtonLink>
          </div>
        </Card>
      </>
    );
  }
  return <Simulator profile={profile} />;
}

function Simulator({ profile }: { profile: StudentProfile }) {
  const [changes, setChanges] = useState<Record<string, Grade>>({});
  const [newSubject, setNewSubject] = useState("");

  const tips = useMemo(() => bestImprovements(profile, scholarships, 6), [profile]);
  const after = useMemo(() => ({ ...profile, results: applyChanges(profile.results, changes) }), [profile, changes]);
  const result = useMemo(() => compare(profile, after, scholarships), [profile, after]);
  const changed = Object.keys(changes).length > 0;

  const taken = new Set(after.results.map((r) => normaliseSubject(r.subject)));
  const addable = LGCSE_SUBJECTS.filter((s) => !taken.has(normaliseSubject(s)));

  function setGrade(subject: string, grade: Grade) {
    setChanges((c) => {
      const original = profile.results.find((r) => r.subject === subject)?.grade;
      const next = { ...c };
      if (original === grade) delete next[subject];
      else next[subject] = grade;
      return next;
    });
  }

  function tryTip(t: Improvement) {
    setChanges({ [t.subject]: t.to });
    document.getElementById("sandbox")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-14">
      <PageTitle
        eyebrow="What if?"
        title={
          <>
            See what a better grade could <span className="text-sunrise">unlock</span>
          </>
        }
        intro="Thinking about rewriting a subject? Try different grades and see which courses and bursaries open up. This is only a test — your saved results don't change."
      />

      <section aria-labelledby="tips">
        <h2 id="tips" className="font-display text-2xl font-extrabold text-fg sm:text-3xl">
          Your quick wins
        </h2>
        <p className="mt-2 text-muted">What happens if you improve one subject by one grade:</p>
        {tips.length > 0 ? (
          <motion.ul
            className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          >
            {tips.map((t, i) => (
              <motion.li
                key={t.subject}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                className={`flex flex-col rounded-3xl border bg-surface p-5 ${
                  i === 0 ? "border-sun-400 shadow-[0_20px_50px_-20px_var(--glow)]" : "border-line"
                }`}
              >
                {i === 0 && (
                  <span className="mb-2 w-fit rounded-full bg-gradient-to-r from-sun-300 to-ember-500 px-3 py-0.5 text-xs font-extrabold uppercase text-brand-950">
                    Biggest boost
                  </span>
                )}
                <p className="font-display text-xl font-bold text-fg">{t.subject}</p>
                <p className="mt-1 flex items-center gap-2 text-lg">
                  <GradeChip grade={t.from} muted />
                  <span aria-label="to">→</span>
                  <GradeChip grade={t.to} />
                </p>
                <p className="mt-3 text-sm font-semibold text-leaf-700 dark:text-leaf-400">
                  +{t.unlockedCourses.length} {t.unlockedCourses.length === 1 ? "course" : "courses"}
                  {t.unlockedBursaries.length > 0 &&
                    ` · +${t.unlockedBursaries.length} ${t.unlockedBursaries.length === 1 ? "bursary" : "bursaries"}`}
                </p>
                <ul className="mt-2 flex-1 space-y-0.5 text-sm text-muted">
                  {t.unlockedCourses.slice(0, 3).map((c) => (
                    <li key={c.course.id} className="truncate">
                      {c.course.name}
                    </li>
                  ))}
                  {t.unlockedCourses.length > 3 && <li>and {t.unlockedCourses.length - 3} more…</li>}
                </ul>
                <button
                  type="button"
                  onClick={() => tryTip(t)}
                  className="mt-4 min-h-11 rounded-xl bg-brand-700 px-4 font-semibold text-white transition hover:bg-brand-600"
                >
                  Try this
                </button>
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <Card className="mt-6">
            <p className="text-fg">
              Improving one grade by one step doesn&apos;t unlock new courses for you — you may already qualify for most of
              them. Try bigger changes below.
            </p>
          </Card>
        )}
      </section>

      <section id="sandbox" aria-labelledby="sandbox-title" className="scroll-mt-24">
        <h2 id="sandbox-title" className="font-display text-2xl font-extrabold text-fg sm:text-3xl">
          Try your own changes
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-fg">Your grades</h3>
              {changed && (
                <button type="button" onClick={() => setChanges({})} className="min-h-10 px-2 text-sm font-semibold text-link underline">
                  Reset
                </button>
              )}
            </div>
            <ul className="mt-4 space-y-2">
              {after.results.map((r) => {
                const original = profile.results.find((o) => o.subject === r.subject);
                const isNew = !original;
                const diff = original ? GRADE_POINTS[r.grade] - GRADE_POINTS[original.grade] : 0;
                return (
                  <li key={r.subject} className="flex items-center gap-3">
                    <label htmlFor={`wi-${r.subject}`} className="flex-1 text-sm text-fg">
                      {r.subject}
                      {isNew && <span className="ml-2 text-xs font-semibold text-link">new</span>}
                      {diff !== 0 && (
                        <span className={`ml-2 text-xs font-semibold ${diff > 0 ? "text-leaf-700 dark:text-leaf-400" : "text-red-700 dark:text-red-300"}`}>
                          {diff > 0 ? `+${diff}` : diff} {Math.abs(diff) === 1 ? "grade" : "grades"}
                        </span>
                      )}
                    </label>
                    <select
                      id={`wi-${r.subject}`}
                      value={r.grade}
                      onChange={(e) => setGrade(r.subject, e.target.value as Grade)}
                      className={`${selectClass()} max-w-24 shrink-0 ${original?.grade !== r.grade ? "border-sun-400 ring-2 ring-sun-400/40" : ""}`}
                    >
                      {GRADES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    {isNew && (
                      <button
                        type="button"
                        aria-label={`Remove ${r.subject}`}
                        onClick={() =>
                          setChanges((c) => {
                            const next = { ...c };
                            delete next[r.subject];
                            return next;
                          })
                        }
                        className="h-10 w-10 rounded-lg text-xl text-muted hover:bg-surface-2"
                      >
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex gap-2">
              <label htmlFor="wi-add" className="sr-only">
                Add a subject you could write
              </label>
              <select id="wi-add" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className={selectClass()}>
                <option value="">Add a subject you could write…</option>
                {addable.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!newSubject}
                onClick={() => {
                  setChanges((c) => ({ ...c, [newSubject]: "C" }));
                  setNewSubject("");
                }}
                className="min-h-12 rounded-xl border border-line px-4 font-semibold text-fg disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </Card>

          <div aria-live="polite" className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="grid grid-cols-2 gap-3">
              <Counter label="Courses you qualify for" before={result.before.courses} after={result.after.courses} />
              <Counter label="Bursaries your grades meet" before={result.before.bursaries} after={result.after.bursaries} />
            </div>
            {!changed && (
              <Card>
                <p className="text-muted">Change a grade on the left (or press “Try this” above) to see what changes.</p>
              </Card>
            )}
            <AnimatePresence>
              {changed && (
                <motion.div key="res" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                  {result.unlockedCourses.length > 0 && (
                    <Card>
                      <h3 className="font-bold text-leaf-700 dark:text-leaf-400">
                        ✓ {result.unlockedCourses.length} new {result.unlockedCourses.length === 1 ? "course" : "courses"} you would qualify for
                      </h3>
                      <ul className="mt-3 space-y-1.5 text-sm">
                        {result.unlockedCourses.map((c) => (
                          <li key={c.course.id} className="flex justify-between gap-3">
                            <span className="text-fg">{c.course.name}</span>
                            <span className="shrink-0 text-muted">{getInstitution(c.course.institutionId)?.shortName}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}
                  {result.unlockedBursaries.length > 0 && (
                    <Card>
                      <h3 className="font-bold text-leaf-700 dark:text-leaf-400">✓ Bursaries your grades would meet</h3>
                      <ul className="mt-3 space-y-1.5 text-sm text-fg">
                        {result.unlockedBursaries.map((m) => (
                          <li key={m.scholarship.id}>
                            <Link href={`/scholarships#${m.scholarship.id}`} className="underline hover:text-link">
                              {m.scholarship.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}
                  {result.lostCourses.length > 0 && (
                    <Card>
                      <h3 className="font-bold text-red-700 dark:text-red-300">
                        ✗ You would no longer qualify for {result.lostCourses.length}{" "}
                        {result.lostCourses.length === 1 ? "course" : "courses"}
                      </h3>
                      <ul className="mt-3 space-y-1 text-sm text-muted">
                        {result.lostCourses.slice(0, 8).map((c) => (
                          <li key={c.course.id}>{c.course.name}</li>
                        ))}
                      </ul>
                    </Card>
                  )}
                  {result.unlockedCourses.length === 0 && result.unlockedBursaries.length === 0 && result.lostCourses.length === 0 && (
                    <Card>
                      <p className="text-muted">This change doesn&apos;t open any new courses or bursaries. Try a different subject or a bigger jump.</p>
                    </Card>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <p className="text-xs text-muted">
              Want to rewrite a subject? Ask your school or the Examinations Council of Lesotho (ECoL) about registration
              dates. Entry requirements here are a guide — confirm with each institution.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function GradeChip({ grade, muted = false }: { grade: Grade; muted?: boolean }) {
  return (
    <span
      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 font-display font-extrabold ${
        muted ? "bg-surface-2 text-muted" : "bg-sun-400 text-brand-950 shadow-[0_0_16px_var(--glow)]"
      }`}
    >
      {grade}
    </span>
  );
}

function Counter({ label, before, after }: { label: string; before: number; after: number }) {
  const diff = after - before;
  return (
    <div className="rounded-3xl border border-line bg-surface p-4">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <motion.span key={after} initial={{ scale: 1.3, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-4xl font-extrabold text-fg">
          {after}
        </motion.span>
        {diff !== 0 && (
          <span className={`text-sm font-bold ${diff > 0 ? "text-leaf-700 dark:text-leaf-400" : "text-red-700 dark:text-red-300"}`}>
            {diff > 0 ? `+${diff}` : diff}
          </span>
        )}
      </p>
      <p className="text-xs text-muted">now: {before}</p>
    </div>
  );
}
