import Link from "next/link";
import { getInstitution } from "@data/institutions";
import { describeGap, type CourseEvaluation } from "@/lib/eligibility";
import { matchReasons, type RankedCourse } from "@/lib/ranking";
import type { Course } from "@/lib/types";
import { Pill, VerifyBadge } from "./ui";

/** The official entry requirement, in plain words, as published by the institution. */
export function requirementSummary(course: Course): string {
  return course.requirementsText;
}

export function CourseMeta({ course }: { course: Course }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      <Pill tone="brand">{course.qualification}</Pill>
      <Pill>{course.faculty}</Pill>
      {course.duration !== "Not stated" && <Pill>{course.duration}</Pill>}
      {course.mode !== "Full-time" && course.mode !== "Not stated" && <Pill tone="sun">{course.mode}</Pill>}
      <VerifyBadge show={course.verify} />
    </div>
  );
}

/** Extra conditions Khanya can't check (portfolio, interview, test…) plus the source link. */
export function CourseFinePrint({ course }: { course: Course }) {
  const conditions = course.requirements?.conditions ?? [];
  return (
    <>
      {conditions.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-amber-900 dark:text-amber-200">
          {conditions.map((c) => (
            <li key={c} className="flex gap-1.5">
              <span aria-hidden="true">ⓘ</span>
              {c}
            </li>
          ))}
        </ul>
      )}
      {course.notes && <p className="mt-1 text-xs text-muted">{course.notes}</p>}
      <p className="mt-2 text-xs text-muted">
        Source:{" "}
        <a href={course.source.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
          {course.source.label}
        </a>
      </p>
    </>
  );
}

/** Circular score meter */
function ScoreRing({ score }: { score: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 shrink-0" role="img" aria-label={`${Math.round(score)}% match`}>
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" className="stroke-surface-2" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          className="stroke-leaf-500"
        />
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-fg">
        {Math.round(score)}
      </span>
    </div>
  );
}

export function TopMatchCard({ match, rank }: { match: RankedCourse; rank: number }) {
  const inst = getInstitution(match.course.institutionId);
  const best = rank === 1;
  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl border bg-surface p-5 sm:p-6 ${
        best ? "border-sun-400 shadow-[0_20px_60px_-15px_var(--glow)]" : "border-line"
      }`}
    >
      {best && (
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sun-400/30 blur-2xl" />
      )}
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${
            best
              ? "bg-gradient-to-r from-sun-300 to-ember-500 text-brand-950 shadow-[0_0_20px_var(--glow)]"
              : "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-300"
          }`}
        >
          <span aria-hidden="true">{best ? "★" : `#${rank}`}</span>
          {best ? "Best match" : "Top 5"}
          <span className="sr-only">, number {rank}</span>
        </span>
        <ScoreRing score={match.score} />
      </div>
      <h3 className="relative mt-2 font-display text-xl font-bold leading-snug text-fg">{match.course.name}</h3>
      {inst && (
        <Link href={`/universities/${inst.id}`} className="relative text-sm font-semibold text-link underline-offset-2 hover:underline">
          {inst.name}
        </Link>
      )}
      <CourseMeta course={match.course} />
      <ul className="relative mt-4 space-y-1.5 text-sm text-muted">
        {matchReasons(match).map((r) => (
          <li key={r} className="flex gap-2">
            <span aria-hidden="true" className="font-bold text-leaf-600 dark:text-leaf-400">✓</span>
            {r}
          </li>
        ))}
      </ul>
      <div className="relative">
        <CourseFinePrint course={match.course} />
      </div>
    </article>
  );
}

export function EligibleRow({ match }: { match: RankedCourse }) {
  return (
    <li className="rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand-500/50 hover:shadow-[0_10px_30px_-15px_var(--glow)]">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-bold leading-snug text-fg">{match.course.name}</h4>
        <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400">
          {Math.round(match.score)}%
        </span>
      </div>
      <CourseMeta course={match.course} />
      <p className="mt-2 text-xs text-muted">Needs: {requirementSummary(match.course)}</p>
      <CourseFinePrint course={match.course} />
    </li>
  );
}

export function AlmostRow({ evaluation }: { evaluation: CourseEvaluation }) {
  const inst = getInstitution(evaluation.course.institutionId);
  return (
    <li className="rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4 dark:border-amber-400/25 dark:bg-amber-400/5">
      <h4 className="font-bold leading-snug text-fg">{evaluation.course.name}</h4>
      {inst && <p className="text-sm text-muted">{inst.name}</p>}
      <CourseMeta course={evaluation.course} />
      <p className="mt-3 text-sm font-semibold text-amber-900 dark:text-amber-200">What you are missing:</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-amber-900 dark:text-amber-200">
        {evaluation.gaps.map((g, i) => (
          <li key={i}>{describeGap(g)}</li>
        ))}
      </ul>
      <CourseFinePrint course={evaluation.course} />
    </li>
  );
}
