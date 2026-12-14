"use client";

import { useState } from "react";
import Link from "next/link";
import { institutions } from "@data/institutions";
import { courses } from "@data/courses";
import { InstitutionCover } from "@/components/InstitutionCover";
import { Container } from "@/components/ui";
import { SectionHeading } from "./SectionHeading";

/**
 * Institutions float slowly from right to left in an endless loop.
 * - Pauses on hover / keyboard focus, and with the Pause button (WCAG 2.2.2).
 * - With "reduce motion", it becomes a normal swipeable row.
 */
export function UniversityCarousel() {
  const [paused, setPaused] = useState(false);

  return (
    <section aria-labelledby="unis-title" className="relative overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-brand-50/70 to-transparent dark:via-brand-800/15" />
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            id="unis-title"
            eyebrow="Featured institutions"
            title="Where will you study?"
            intro="Universities, polytechnics and colleges across Lesotho."
          />
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="mb-10 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-fg shadow-sm transition hover:border-brand-500 hover:shadow-[0_0_20px_var(--glow)] motion-reduce:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
            </svg>
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> scrolling institutions</span>
          </button>
        </div>
      </Container>

      <div
        className="group relative motion-reduce:overflow-x-auto motion-reduce:no-scrollbar [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        role="region"
        aria-label="Institutions"
      >
        <div
          className="flex w-max animate-marquee py-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:px-4"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          <CardList />
          {/* Second copy makes the loop seamless; hidden from screen readers and keyboard */}
          <CardList duplicate />
        </div>
      </div>
    </section>
  );
}

function CardList({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className={`flex shrink-0 ${duplicate ? "motion-reduce:hidden" : ""}`} aria-hidden={duplicate || undefined}>
      {institutions.map((inst) => {
        const count = courses.filter((c) => c.institutionId === inst.id).length;
        return (
          // Padding (not gap) keeps both copies exactly the same width, so -50% lines up perfectly
          <li key={inst.id} className="w-52 shrink-0 pr-4 sm:w-56">
            <Link
              href={`/universities/${inst.id}`}
              tabIndex={duplicate ? -1 : undefined}
              className="group/card flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-sun-400/70 hover:shadow-[0_16px_40px_-14px_var(--glow)] focus-visible:-translate-y-1.5"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <InstitutionCover institution={inst} sizes="224px" size="sm" />
                <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-brand-800">
                  {inst.type}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-fg">{inst.name}</h3>
                <p className="mt-0.5 truncate text-xs text-muted">{inst.location}</p>
                <p className="mt-auto pt-2.5 text-xs font-bold text-link">
                  {count} {count === 1 ? "course" : "courses"} <span aria-hidden="true">→</span>
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
