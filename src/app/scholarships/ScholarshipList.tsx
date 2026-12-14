"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { scholarships } from "@data/scholarships";
import type { Scholarship, ScholarshipType } from "@/lib/types";
import { Pill, VerifyBadge, selectClass } from "@/components/ui";
import { BursaryMatchDetails, BursaryStatusBadge } from "@/components/BursaryMatch";
import { matchBursaries, type BursaryMatch } from "@/lib/bursaries";
import { computeMatches } from "@/lib/matches";
import { useStudentProfile } from "@/lib/storage";

const TYPES: ScholarshipType[] = ["Lesotho Government", "Company", "Foundation / NGO", "Foreign government"];
const LOCATIONS = ["Lesotho", "Abroad"] as const;
const STATUS_ORDER: Record<Scholarship["status"], number> = { open: 0, annual: 1, paused: 2 };

/** Days until an ISO deadline (negative = passed). */
export function daysUntil(iso: string, now = new Date()): number {
  const end = new Date(`${iso}T23:59:59`);
  return Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function StatusBadge({ s }: { s: Scholarship }) {
  if (s.status === "paused")
    return (
      <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800 dark:bg-red-500/15 dark:text-red-300">
        Paused — not taking new students
      </span>
    );
  if (s.status === "open")
    return (
      <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400">
        Open now
      </span>
    );
  return <Pill tone="sun">Opens once a year</Pill>;
}

function Deadline({ s }: { s: Scholarship }) {
  if (!s.deadline) {
    return (
      <p className="text-sm text-muted">
        <span className="font-bold text-fg">When to apply: </span>
        {s.deadlineNote}
      </p>
    );
  }
  const days = daysUntil(s.deadline);
  const tone = days < 0 ? "text-muted" : days <= 30 ? "text-red-700 dark:text-red-300" : "text-green-800 dark:text-leaf-400";
  return (
    <p className="text-sm text-muted">
      <span className="font-bold text-fg">Deadline:</span> {formatDate(s.deadline)}{" "}
      <span className={`font-semibold ${tone}`}>({days < 0 ? "closed" : days === 0 ? "closes today" : `${days} days left`})</span>
      {s.deadlineNote && <span className="block">{s.deadlineNote}</span>}
    </p>
  );
}

export function ScholarshipList() {
  const [type, setType] = useState("");
  const [location, setLocation] = useState("");
  const [hidePaused, setHidePaused] = useState(false);
  const profile = useStudentProfile();
  const hasResults = !!profile && profile.results.length > 0;
  const personal = useMemo(() => {
    if (!profile || profile.results.length === 0) return new Map<string, BursaryMatch>();
    const count = computeMatches(profile).ranked.length;
    return new Map(matchBursaries(profile, scholarships, count).map((m) => [m.scholarship.id, m]));
  }, [profile]);

  const list = scholarships
    .filter((s) => !type || s.type === type)
    .filter((s) => !location || s.studyLocation === location || s.studyLocation === "Lesotho or abroad")
    .filter((s) => !hidePaused || s.status !== "paused")
    .sort((a, b) => {
      if (STATUS_ORDER[a.status] !== STATUS_ORDER[b.status]) return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
      if (a.deadline) return -1;
      if (b.deadline) return 1;
      return 0;
    });

  const lastChecked = scholarships.map((s) => s.lastChecked).sort().at(-1);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-sun-400/50 bg-sun-200/30 p-4 text-sm text-fg dark:bg-sun-400/10">
        <strong>For school leavers going to university or college.</strong> Most schemes open once a year, so note when
        each one usually opens and prepare your documents early. Details were last checked on{" "}
        {lastChecked ? formatDate(lastChecked) : "—"} — always confirm on the official page before applying, and never pay an
        agent to apply for you.
        {profile !== null &&
          (hasResults ? (
            <span className="mt-2 block font-semibold">Each card shows how your results compare with its requirements.</span>
          ) : (
            <span className="mt-2 block">
              <Link href="/results" className="font-semibold text-link underline">
                Enter your results
              </Link>{" "}
              to see which bursaries you may qualify for.
            </span>
          ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-medium text-muted">
          Type
          <select className={`${selectClass()} mt-1`} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-muted">
          Where you study
          <select className={`${selectClass()} mt-1`} value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">Anywhere</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l === "Lesotho" ? "In Lesotho" : "Abroad"}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-12 items-center gap-3 self-end rounded-xl border border-line bg-surface px-3 text-sm font-medium text-fg">
          <input
            type="checkbox"
            checked={hidePaused}
            onChange={(e) => setHidePaused(e.target.checked)}
            className="h-5 w-5 accent-brand-600"
          />
          Hide paused schemes
        </label>
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {list.length} {list.length === 1 ? "result" : "results"}
      </p>

      <ul className="space-y-4">
        {list.map((s) => (
          <li
            key={s.id}
            id={s.id}
            className={`relative scroll-mt-24 overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_10px_40px_-20px_rgb(0_32_159/0.3)] transition hover:-translate-y-1 hover:border-sun-400/70 hover:shadow-[0_20px_50px_-20px_var(--glow)] ${
              s.status === "paused" ? "opacity-80" : ""
            }`}
          >
            <div
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-1.5 ${
                s.status === "paused" ? "bg-line" : "bg-gradient-to-b from-sun-300 via-sun-400 to-leaf-500"
              }`}
            />
            <div className="flex flex-wrap gap-1.5">
              <StatusBadge s={s} />
              <Pill tone="brand">{s.type}</Pill>
              <Pill tone="leaf">{s.studyLocation}</Pill>
              <VerifyBadge show={s.verify} />
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-fg">{s.name}</h2>
            <p className="text-sm text-muted">{s.provider}</p>
            {personal.get(s.id) && (
              <div className="mt-4 rounded-2xl border border-line p-4">
                <p className="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold text-fg">
                  Your results: <BursaryStatusBadge status={personal.get(s.id)!.status} />
                </p>
                <BursaryMatchDetails match={personal.get(s.id)!} compact />
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-bold text-fg">Who can apply</h3>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted">
                  {s.eligibility.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-fg">What it covers</h3>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted">
                  {s.coverage.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-surface-2 p-4">
              <Deadline s={s} />
              <p className="text-sm text-muted">
                <span className="font-bold text-fg">How to apply: </span>
                {s.howToApply}
              </p>
              {s.contact && (
                <p className="text-sm text-muted">
                  <span className="font-bold text-fg">Contact: </span>
                  {s.contact}
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <a href={s.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-link underline">
                Official information<span className="sr-only"> about {s.name} (opens in a new tab)</span> ↗
              </a>
              <details className="text-xs text-muted">
                <summary className="cursor-pointer rounded py-2 hover:text-fg">Sources</summary>
                <ul className="mt-1 space-y-1">
                  {s.sources.map((src) => (
                    <li key={src.url}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
