import { Container } from "@/components/ui";
import { StaggerItem, StaggerList } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    title: "Enter your results",
    text: "Pick your LGCSE subjects and grades. They stay on your phone — no account needed.",
    icon: (
      <path d="M9 5h10M9 12h10M9 19h10M4 5h.01M4 12h.01M4 19h.01" />
    ),
  },
  {
    title: "See your matches",
    text: "Every course you qualify for, your top 5 best fits, and what you need for the ones you almost reach.",
    icon: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z" />,
  },
  {
    title: "Get advice & funding",
    text: "Ask the AI Advisor about careers and applications, and find bursaries like NMDS to pay for it.",
    icon: <path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5" />,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title={
            <>
              Three steps to your <span className="text-brand-600 dark:text-sun-300">next chapter</span>
            </>
          }
        />
        <StaggerList className="relative grid gap-5 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-transparent via-sun-400 to-transparent md:block"
          />
          {STEPS.map((s, i) => (
            <StaggerItem key={s.title}>
              <div className="relative h-full rounded-3xl border border-line bg-surface p-6 shadow-[0_10px_40px_-20px_rgb(0_32_159/0.3)] transition hover:-translate-y-1">
                <div className="flex items-center gap-4">
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sun-300 to-ember-500 text-brand-950 shadow-[0_0_30px_var(--glow)]">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {s.icon}
                    </svg>
                  </span>
                  <span className="font-display text-5xl font-extrabold text-line" aria-hidden="true">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-fg">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerList>
      </Container>
    </section>
  );
}
