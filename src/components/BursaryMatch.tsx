import Link from "next/link";
import { STATUS_LABEL, type BursaryMatch, type BursaryMatchStatus } from "@/lib/bursaries";

const TONE: Record<BursaryMatchStatus, string> = {
  likely: "bg-green-100 text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400",
  possible: "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-300",
  notYet: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
  notThisRoute: "bg-surface-2 text-muted",
  paused: "bg-surface-2 text-muted",
};
const ICON: Record<BursaryMatchStatus, string> = { likely: "✓", possible: "•", notYet: "↑", notThisRoute: "–", paused: "⏸" };

export function BursaryStatusBadge({ status }: { status: BursaryMatchStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[status]}`}>
      <span aria-hidden="true">{ICON[status]}</span>
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Detailed explanation: what you meet, what you are missing, what you must also confirm. */
export function BursaryMatchDetails({ match, compact = false }: { match: BursaryMatch; compact?: boolean }) {
  return (
    <div className="space-y-2 text-sm">
      {match.met.length > 0 && (
        <ul className="space-y-1">
          {match.met.map((m) => (
            <li key={m} className="flex gap-2 text-fg">
              <span aria-hidden="true" className="font-bold text-leaf-600 dark:text-leaf-400">✓</span>
              {m}
            </li>
          ))}
        </ul>
      )}
      {match.missing.length > 0 && (
        <ul className="space-y-1">
          {match.missing.map((m) => (
            <li key={m} className="flex gap-2 text-amber-900 dark:text-amber-200">
              <span aria-hidden="true" className="font-bold">✗</span>
              {m}
            </li>
          ))}
        </ul>
      )}
      {!compact && match.alsoNeeded.length > 0 && (
        <p className="text-muted">
          <span className="font-semibold text-fg">You also need: </span>
          {match.alsoNeeded.join(" · ")}
        </p>
      )}
    </div>
  );
}

export function BursaryMatchCard({ match }: { match: BursaryMatch }) {
  const s = match.scholarship;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-leaf-500/50 hover:shadow-[0_14px_40px_-18px_var(--glow)]">
      <BursaryStatusBadge status={match.status} />
      <h3 className="mt-2 font-display text-lg font-bold leading-snug text-fg">{s.name}</h3>
      <p className="text-xs text-muted">{s.provider}</p>
      <div className="mt-3 flex-1">
        <BursaryMatchDetails match={match} />
      </div>
      <p className="mt-3 text-xs text-muted">
        <span className="font-semibold text-fg">When: </span>
        {s.deadlineNote}
      </p>
      <Link href={`/scholarships#${s.id}`} className="mt-3 text-sm font-bold text-link">
        Full details <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
