import Link from "next/link";
import { site } from "@/config/site";
import { images, type SiteImage } from "@/config/images";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
  const all: SiteImage[] = Object.values(images);
  const credits = [...new Map(all.map((i) => [i.credit, { url: i.sourceUrl, license: i.license }])).entries()];
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line bg-surface pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-sun-400/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-muted">
            {site.tagline}. Find the universities, courses and bursaries that fit your LGCSE results.
          </p>
          <p className="mt-6 max-w-sm text-sm text-muted">
            Khanya is a guide only. Entry requirements, fees and dates change every year — always confirm with the
            institution before you apply.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg">Explore</h2>
          <ul className="mt-4 space-y-2">
            {[...site.nav, ...site.more].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg">Contact us</h2>
          <ul className="mt-4 space-y-2 text-muted">
            <li>
              <a href={`mailto:${site.contacts.email}`} className="break-all hover:text-fg">
                <span aria-hidden="true">✉ </span>
                {site.contacts.email}
              </a>
            </li>
            {site.contacts.phones.map((p) => (
              <li key={p}>
                <a href={`tel:${p.replace(/\s/g, "")}`} className="hover:text-fg">
                  <span aria-hidden="true">☎ </span>
                  {p}
                </a>
              </li>
            ))}
            <li>{site.contacts.location}</li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-muted sm:px-6 md:flex-row md:items-start md:justify-between">
          <p>© {site.name}. Made for the students of Lesotho.</p>
          <details className="max-w-xl md:text-right">
            <summary className="cursor-pointer rounded hover:text-fg">Photo credits</summary>
            <p className="mt-2 leading-relaxed">
              {credits.map(([name, { url, license }], i) => (
                <span key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
                    {name}
                  </a>
                  {license && (
                    <>
                      {" "}(
                      <a href={license.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
                        {license.name}
                      </a>
                      , Wikimedia Commons)
                    </>
                  )}
                  {i < credits.length - 1 ? ", " : ""}
                </span>
              ))}
              . Other photos via Unsplash.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}
