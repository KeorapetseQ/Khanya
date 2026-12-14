"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { LGCSE_SUBJECTS } from "@data/subjects";
import { GRADES, type Grade } from "@/config/grades";
import { INTERESTS } from "@/lib/interests";
import { clearProfile, saveProfile, useStudentProfile } from "@/lib/storage";
import type { Interest, StudentProfile } from "@/lib/types";
import { selectClass } from "@/components/ui";

interface Row {
  key: number;
  subject: string;
  grade: Grade | "";
}

const STARTER_SUBJECTS = ["English Language", "Sesotho", "Mathematics", "", "", "", ""];

export function ResultsEntry() {
  const profile = useStudentProfile();
  if (profile === null) return <p className="text-muted">Loading…</p>;
  return <ResultsForm initial={profile} />;
}

let nextKey = 1;

function ResultsForm({ initial }: { initial: StudentProfile }) {
  const router = useRouter();
  const formId = useId();
  const [rows, setRows] = useState<Row[]>(() =>
    initial.results.length
      ? initial.results.map((r) => ({ key: nextKey++, subject: r.subject, grade: r.grade }))
      : STARTER_SUBJECTS.map((subject) => ({ key: nextKey++, subject, grade: "" })),
  );
  const [interests, setInterests] = useState<Interest[]>(initial.interests);
  const [error, setError] = useState<string | null>(null);

  const chosen = new Set(rows.map((r) => r.subject).filter(Boolean));

  function update(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setError(null);
  }

  function toggleInterest(id: Interest) {
    setInterests((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const filled = rows.filter((r) => r.subject || r.grade);
    if (filled.some((r) => !r.subject || !r.grade)) {
      setError("Each row needs both a subject and a grade. Remove empty rows or complete them.");
      return;
    }
    if (filled.length === 0) {
      setError("Add at least one subject and grade.");
      return;
    }
    saveProfile({
      results: filled.map((r) => ({ subject: r.subject, grade: r.grade as Grade })),
      interests,
    });
    router.push("/matches");
  }

  function onClear() {
    if (!window.confirm("Remove all your saved results?")) return;
    clearProfile();
    setRows(STARTER_SUBJECTS.map((subject) => ({ key: nextKey++, subject, grade: "" })));
    setInterests([]);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <fieldset className="space-y-3">
        <legend className="mb-2 text-lg font-semibold">Subjects and grades</legend>
        <div className="hidden grid-cols-[1fr_7rem_3rem] gap-2 px-1 text-sm font-medium text-muted sm:grid">
          <span>Subject</span>
          <span>Grade</span>
          <span className="sr-only">Remove</span>
        </div>
        <ul className="space-y-3">
          {rows.map((row, i) => {
            const subjectId = `${formId}-s-${row.key}`;
            const gradeId = `${formId}-g-${row.key}`;
            return (
              <li
                key={row.key}
                className="grid grid-cols-[1fr_6rem_2.75rem] items-end gap-2 rounded-xl border border-line bg-surface p-2 sm:grid-cols-[1fr_7rem_3rem] sm:border-0 sm:bg-transparent sm:p-0"
              >
                <div>
                  <label htmlFor={subjectId} className="mb-1 block text-xs text-muted sm:sr-only">
                    Subject {i + 1}
                  </label>
                  <select
                    id={subjectId}
                    className={selectClass()}
                    value={row.subject}
                    onChange={(e) => update(row.key, { subject: e.target.value })}
                  >
                    <option value="">Choose a subject…</option>
                    {LGCSE_SUBJECTS.map((s) => (
                      <option key={s} value={s} disabled={chosen.has(s) && s !== row.subject}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={gradeId} className="mb-1 block text-xs text-muted sm:sr-only">
                    Grade
                  </label>
                  <select
                    id={gradeId}
                    className={selectClass()}
                    value={row.grade}
                    onChange={(e) => update(row.key, { grade: e.target.value as Grade })}
                  >
                    <option value="">—</option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-xl text-muted hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                  aria-label={`Remove ${row.subject || `subject ${i + 1}`}`}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => setRows((rs) => [...rs, { key: nextKey++, subject: "", grade: "" }])}
          className="min-h-11 rounded-xl border-2 border-dashed border-line px-4 py-2 font-medium text-muted hover:border-brand-500 hover:text-link"
        >
          + Add a subject
        </button>
      </fieldset>

      <fieldset>
        <legend className="text-lg font-semibold">What are you interested in? (optional)</legend>
        <p className="mb-3 text-sm text-muted">Choose any. This helps us pick your top 5.</p>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((it) => {
            const on = interests.includes(it.id);
            return (
              <button
                type="button"
                key={it.id}
                aria-pressed={on}
                onClick={() => toggleInterest(it.id)}
                className={`min-h-10 rounded-full px-4 py-2 text-sm font-medium ring-1 ring-inset ${
                  on ? "bg-brand-700 text-white ring-brand-700" : "bg-surface text-muted ring-line hover:ring-brand-600"
                }`}
              >
                {on && <span aria-hidden="true">✓ </span>}
                {it.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="min-h-14 rounded-2xl bg-sun-400 px-7 py-3 text-lg font-extrabold text-brand-950 shadow-[0_8px_30px_var(--glow)] transition hover:-translate-y-0.5 hover:bg-sun-300">
          Save and see my matches
        </button>
        {initial.results.length > 0 && (
          <button type="button" onClick={onClear} className="min-h-11 px-3 text-sm font-medium text-muted underline">
            Clear my results
          </button>
        )}
      </div>
    </form>
  );
}
