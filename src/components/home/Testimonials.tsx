import { testimonials } from "@data/testimonials";
import { ButtonLink, Container } from "@/components/ui";
import { Reveal, StaggerItem, StaggerList } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

export function Testimonials() {
  const anySample = testimonials.some((t) => t.sample);
  return (
    <section aria-labelledby="quotes-title" className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          id="quotes-title"
          align="center"
          eyebrow="Student voices"
          title="Made for ambitious Basotho students"
          intro={anySample ? "Example quotes — real student stories are coming soon." : undefined}
        />
        <StaggerList className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <StaggerItem key={i}>
              <figure className="relative flex h-full flex-col rounded-3xl border border-line bg-surface p-6 shadow-[0_10px_40px_-20px_rgb(0_32_159/0.3)]">
                <span aria-hidden="true" className="font-display text-6xl leading-none text-sun-400">
                  “
                </span>
                <blockquote className="-mt-4 flex-1 text-lg leading-relaxed text-fg">{t.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-leaf-600 font-bold text-white">
                    {t.sample ? (
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z" />
                      </svg>
                    ) : (
                      t.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                    )}
                  </span>
                  <span>
                    <span className="block font-bold text-fg">{t.name}</span>
                    <span className="block text-sm text-muted">{t.detail}</span>
                  </span>
                  {t.sample && (
                    <span className="ml-auto rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted">Sample</span>
                  )}
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </StaggerList>

        <Reveal className="relative mt-20 overflow-hidden rounded-[2rem] bg-gradient-to-br from-sun-300 via-sun-400 to-ember-500 px-6 py-12 text-center text-brand-950 sm:px-12">
          <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/30 blur-2xl" />
          <h2 className="relative font-display text-3xl font-extrabold sm:text-4xl">Ready to see where your results can take you?</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-brand-950/80">It takes about two minutes. Free, private, and made for you.</p>
          <div className="relative mt-6">
            <ButtonLink href="/results" variant="primary">
              Enter my results <span aria-hidden="true">→</span>
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
