import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function VerifyBadge({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-200"
      title="This information has not been confirmed yet. Please check with the institution."
    >
      <span aria-hidden="true">⚠</span> Please verify
    </span>
  );
}

const PILL_TONES = {
  slate: "bg-surface-2 text-muted",
  brand: "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-300",
  leaf: "bg-green-100 text-green-800 dark:bg-leaf-500/15 dark:text-leaf-400",
  sun: "bg-sun-200 text-amber-900 dark:bg-sun-400/15 dark:text-sun-300",
};

export function Pill({ children, tone = "slate" }: { children: ReactNode; tone?: keyof typeof PILL_TONES }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${PILL_TONES[tone]}`}>{children}</span>;
}

/** Big, expressive page heading with an optional eyebrow and intro. */
export function PageTitle({ title, intro, eyebrow }: { title: ReactNode; intro?: ReactNode; eyebrow?: string }) {
  return (
    <div className="relative mb-10 pt-10 sm:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-10 h-56 w-56 rounded-full bg-sun-400/25 blur-3xl" />
      {eyebrow && (
        <p className="relative mb-3 text-sm font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-sun-300">{eyebrow}</p>
      )}
      <h1 className="relative font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-fg sm:text-5xl">{title}</h1>
      {intro && <div className="relative mt-4 max-w-2xl text-lg text-muted">{intro}</div>}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "sun";
  className?: string;
}) {
  const styles = {
    primary: "bg-brand-700 text-white shadow-lg shadow-brand-700/25 hover:bg-brand-600",
    secondary: "bg-surface text-fg ring-1 ring-inset ring-line hover:ring-brand-500",
    sun: "bg-sun-400 text-brand-950 shadow-[0_8px_30px_var(--glow)] hover:bg-sun-300",
  }[variant];
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 py-3 font-bold transition-all hover:-translate-y-0.5 ${styles} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border border-line bg-surface p-5 shadow-[0_10px_40px_-20px_rgb(0_32_159/0.25)] sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function selectClass() {
  return "min-h-12 w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-fg focus:border-brand-500";
}
