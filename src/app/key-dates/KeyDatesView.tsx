"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { institutions } from "@data/institutions";
import { scholarships } from "@data/scholarships";
import { MONTHS, icsEvents, keyDates, type KeyDate, type WindowState } from "@/lib/keydates";
import { Card, PageTitle } from "@/components/ui";
import { Reveal } from "@/components/motion";

/** true only in the browser — dates depend on "today", which must not be frozen at build time. */
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function fmt(iso: string, withYear = true) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

function download(items: KeyDate[], filename: string) {
  const blob = new Blob([icsEvents(items, new Date())], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const STATE: Record<WindowState, { label: string; cls: string }> = {
  "may-be-open": {
    label: "May be open now — check!",
    cls: "bg-green-100 text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400",
  },
  "expected-soon": {
    label: "Expected within 2 months",
    cls: "bg-sun-200 text-amber-900 dark:bg-sun-400/15 dark:text-sun-300",
  },
  "expected-later": { label: "Expected", cls: "bg-surface-2 text-muted" },
};

export function KeyDatesView() {
  const isClient = useIsClient();
  const today = useMemo(() => (isClient ? new Date() : null), [isClient]);
  const dates = useMemo(() => (today ? keyDates(scholarships, today) : []), [today]);
  const noFixedDate = scholarships.filter((s) => !s.window && s.status !== "paused");
  const paused = scholarships.filter((s) => s.status === "paused");
  const withWebsite = institutions.filter((i) => i.website);

  return (
    <div className="space-y-14">
      <PageTitle
        eyebrow="Key dates"
        title={
          <>
            Never miss an <span className="text-sunrise">application</span>
          </>
        }
        intro="When bursaries usually open, based on their last confirmed dates. Add reminders to your phone so you are ready on time."
      />

      <div className="rounded-3xl border border-sun-400/50 bg-sun-200/30 p-4 text-sm text-fg dark:bg-sun-400/10">
        <strong>These are estimates.</strong> Dates move every year, so Khanya uses last year&apos;s dates to guess the next
        window. Your reminder tells you when to start checking — always confirm the real dates on the official page.
      </div>

      <section aria-labelledby="upcoming">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="upcoming" className="font-display text-2xl font-extrabold text-fg sm:text-3xl">
            Coming up
          </h2>
          {dates.length > 0 && (
            <button
              type="button"
              onClick={() => download(dates, "khanya-key-dates.ics")}
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-sun-400 px-5 font-bold text-brand-950 shadow-[0_8px_30px_var(--glow)] transition hover:-translate-y-0.5 hover:bg-sun-300"
            >
              <CalendarIcon /> Add all to my calendar
            </button>
          )}
        </div>

        {!today ? (
          <p className="mt-6 text-muted">Loading dates…</p>
        ) : (
          <>
            {/* Year strip: where each window falls */}
            <Reveal className="mt-6">
              <ol className="grid grid-cols-6 gap-1.5 sm:grid-cols-12" aria-label="Months of the year">
                {MONTHS.map((m, i) => {
                  const here = dates.filter((d) => d.month === i);
                  const isNow = today.getMonth() === i;
                  return (
                    <li
                      key={m}
                      className={`flex min-h-20 flex-col rounded-2xl border p-2 text-center ${
                        isNow ? "border-sun-400 bg-sun-200/40 dark:bg-sun-400/10" : "border-line bg-surface"
                      }`}
                    >
                      <span className={`text-xs font-bold ${isNow ? "text-fg" : "text-muted"}`}>{m.slice(0, 3)}</span>
                      <span className="mt-1 flex flex-1 flex-wrap content-start justify-center gap-1">
                        {here.map((d) => (
                          <a
                            key={d.scholarship.id}
                            href={`#kd-${d.scholarship.id}`}
                            title={d.scholarship.name}
                            className="h-3 w-3 rounded-full bg-gradient-to-br from-sun-300 to-ember-500 shadow-[0_0_8px_var(--glow)]"
                          >
                            <span className="sr-only">{d.scholarship.name}</span>
                          </a>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </Reveal>

            <motion.ul
              className="mt-6 space-y-4"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
            >
              {dates.map((d) => {
                const s = d.scholarship;
                const st = STATE[d.window.state];
                return (
                  <motion.li
                    key={s.id}
                    id={`kd-${s.id}`}
                    variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                    className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5 sm:flex sm:items-center sm:gap-6"
                  >
                    <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-leaf-700 text-white">
                      <span className="text-xs font-semibold uppercase tracking-wide text-white/80">{MONTHS[d.month].slice(0, 3)}</span>
                      <span className="font-display text-3xl font-extrabold">{new Date(`${d.window.open}T00:00:00`).getDate()}</span>
                    </div>
                    <div className="mt-4 min-w-0 flex-1 sm:mt-0">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>
                      <h3 className="mt-2 font-display text-xl font-bold text-fg">{s.name}</h3>
                      <p className="text-sm text-muted">
                        Expected around <strong className="text-fg">{fmt(d.window.open)}</strong> to{" "}
                        <strong className="text-fg">{fmt(d.window.close)}</strong>
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Last confirmed window: {fmt(s.window!.lastOpen)} – {fmt(s.window!.lastClose)}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 sm:mt-0 sm:flex-col">
                      <button
                        type="button"
                        onClick={() => download([d], `khanya-${s.id}.ics`)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-600"
                      >
                        <CalendarIcon /> Add reminder
                      </button>
                      <Link
                        href={`/scholarships#${s.id}`}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold text-fg hover:border-brand-500"
                      >
                        Details
                      </Link>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
            <p className="mt-3 text-xs text-muted">
              The calendar file works with Google Calendar, Samsung Calendar and Apple Calendar. You get an alert the day
              before each expected opening.
            </p>
          </>
        )}
      </section>

      <Reveal as="section">
        <h2 className="font-display text-2xl font-extrabold text-fg sm:text-3xl">No fixed date — check regularly</h2>
        <p className="mt-2 text-muted">These open at different times each year, or follow your institution&apos;s admission.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {noFixedDate.map((s) => (
            <li key={s.id}>
              <Link
                href={`/scholarships#${s.id}`}
                className="block h-full rounded-2xl border border-line bg-surface p-4 transition hover:border-brand-500/60"
              >
                <p className="font-bold text-fg">{s.name}</p>
                <p className="mt-1 text-sm text-muted">{s.deadlineNote}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="section">
        <h2 className="font-display text-2xl font-extrabold text-fg sm:text-3xl">University & college applications</h2>
        <p className="mt-2 text-muted">
          Each institution sets its own dates. Apply early — the NMDS loan bursary only funds students who are admitted.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {withWebsite.map((i) => (
            <li key={i.id}>
              <Card className="h-full !p-4">
                <p className="font-bold text-fg">{i.name}</p>
                <p className="mt-1 text-sm text-muted">{i.applicationDates.note}</p>
                <a
                  href={i.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-link underline"
                >
                  Official website<span className="sr-only"> of {i.name} (opens in a new tab)</span> ↗
                </a>
              </Card>
            </li>
          ))}
        </ul>
      </Reveal>

      {paused.length > 0 && (
        <Reveal as="section">
          <h2 className="font-display text-xl font-bold text-fg">Paused this year</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {paused.map((s) => (
              <li key={s.id}>
                <strong className="text-fg">{s.name}:</strong> {s.deadlineNote}
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4M12 14v4M10 16h4" />
    </svg>
  );
}
