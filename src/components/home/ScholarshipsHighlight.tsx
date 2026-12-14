import Image from "next/image";
import Link from "next/link";
import { scholarships } from "@data/scholarships";
import { images } from "@/config/images";
import { ButtonLink, Container } from "@/components/ui";
import { Reveal, StaggerItem, StaggerList, TiltCard } from "@/components/motion";
import { SectionHeading } from "./SectionHeading";

export function ScholarshipsHighlight() {
  const featured = scholarships.find((s) => s.id === "nmds-loan-bursary") ?? scholarships[0];
  const others = scholarships.filter((s) => s.id !== featured.id).slice(0, 3);
  const img = images.graduatesWalking;

  return (
    <section aria-labelledby="sch-title" className="overflow-x-clip py-20 sm:py-28">
      <Container className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="relative order-last lg:order-first">
          <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-sun-400/40 via-ember-500/20 to-leaf-500/30 blur-2xl" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line">
            <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
          </div>
          <div className="glass animate-float absolute -bottom-5 -right-2 rounded-2xl border border-line p-4 shadow-xl sm:-right-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Funding available</p>
            <p className="font-display text-2xl font-extrabold text-fg">
              {scholarships.length} <span className="text-base font-semibold text-muted">bursaries & scholarships</span>
            </p>
          </div>
        </Reveal>

        <div>
          <SectionHeading
            id="sch-title"
            eyebrow="Scholarships"
            title={
              <>
                Don&apos;t let money <span className="text-leaf-600 dark:text-leaf-400">stop your dream</span>
              </>
            }
            intro="Government bursaries, international scholarships and university discounts — all in one place."
          />

          <Reveal>
            <TiltCard>
              <Link
                href="/scholarships"
                className="block overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-leaf-700 p-6 text-white"
              >
                <span className="inline-flex rounded-full bg-sun-400 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-brand-950">
                  Most popular
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold">{featured.name}</h3>
                <p className="mt-1 text-white/80">{featured.provider}</p>
                <p className="mt-4 text-sm text-white/90">Covers: {featured.coverage.join(" · ")}</p>
              </Link>
            </TiltCard>
          </Reveal>

          <StaggerList className="mt-4 grid gap-3 sm:grid-cols-3">
            {others.map((s) => (
              <StaggerItem key={s.id}>
                <Link
                  href="/scholarships"
                  className="block h-full rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-1 hover:border-sun-400 hover:shadow-[0_10px_30px_-10px_var(--glow)]"
                >
                  <p className="text-xs font-semibold text-muted">{s.type}</p>
                  <h3 className="mt-1 font-bold leading-snug text-fg">{s.name}</h3>
                </Link>
              </StaggerItem>
            ))}
          </StaggerList>

          <Reveal className="mt-6">
            <ButtonLink href="/scholarships" variant="secondary">
              See all scholarships <span aria-hidden="true">→</span>
            </ButtonLink>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
