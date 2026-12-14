"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/config/site";
import { useStudentProfile } from "@/lib/storage";
import { ThemeToggle } from "./theme";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

/** Keep Tab / Shift+Tab inside the open mobile menu. */
function trapFocus(e: React.KeyboardEvent<HTMLElement>) {
  if (e.key !== "Tab") return;
  const items = e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-fg">
      <span aria-hidden="true" className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-sun-400 blur-md opacity-70 transition-opacity group-hover:opacity-100" />
        <span className="relative h-6 w-6 rounded-full bg-gradient-to-br from-sun-200 via-sun-400 to-ember-500" />
      </span>
      Khanya
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const profile = useStudentProfile();
  const hasResults = !!profile && profile.results.length > 0;
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Mobile menu: Esc closes, focus moves in, page behind does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const toggle = toggleRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      toggle?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/90 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
  
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-sm font-semibold">
              {site.nav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative z-10 block rounded-full px-4 py-2 transition-colors ${
                        active ? "text-brand-950" : "text-muted hover:text-fg"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-sun-400 shadow-[0_0_20px_var(--glow)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
  
          <div className="flex items-center gap-2">
            {hasResults && (
              <Link
                href="/matches"
                className="hidden rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-brand-600 sm:inline-flex"
              >
                My matches
              </Link>
            )}
            <ThemeToggle />
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-fg hover:bg-surface-2 lg:hidden"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </button>
          </div>
        </div>
  
      </header>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-50 bg-brand-950/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              key="drawer"
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 right-0 z-50 flex w-[min(20rem,85vw)] flex-col bg-surface p-5 shadow-2xl lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              onKeyDown={trapFocus}
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-fg hover:bg-surface-2"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <nav aria-label="Mobile" className="mt-8">
                <motion.ul
                  className="space-y-1"
                  initial="hidden"
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
                >
                  {[...site.nav, ...(hasResults ? site.more : [])].map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <motion.li
                        key={item.href}
                        variants={{ hidden: { opacity: 0, x: 24 }, show: { opacity: 1, x: 0 } }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-12 items-center rounded-2xl px-4 font-display text-lg font-bold ${
                            active ? "bg-sun-400 text-brand-950" : "text-fg hover:bg-surface-2"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </nav>
              <div className="mt-auto flex items-center justify-between rounded-2xl bg-surface-2 p-4">
                <span className="text-sm font-medium text-muted">Dark mode</span>
                <ThemeToggle />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
