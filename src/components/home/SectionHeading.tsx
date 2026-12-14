import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  align = "left",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={`mb-10 ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-sun-300">{eyebrow}</p>
      <h2 id={id} className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-fg sm:text-5xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg text-muted">{intro}</p>}
    </Reveal>
  );
}
