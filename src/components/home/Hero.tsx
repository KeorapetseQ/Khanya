"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { images } from "@/config/images";
import { CountUp, WordReveal } from "@/components/motion";

export function Hero({ stats }: { stats: { value: number; label: string; href: string }[] }) {
  const img = images.hero;
  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate -mt-16 flex min-h-[92svh] items-end overflow-hidden pt-16 text-white">
      <Image
        src={img.src}
        alt={img.alt}
        fill
        priority
        sizes="100vw"
        quality={75}
        className="-z-30 object-cover object-[50%_60%]"
      />
      {/* Readability overlay */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-gradient-to-t from-brand-950 via-brand-950/70 to-brand-950/20" />
      {/* Slowly moving glow ("khanya" = light) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-aurora absolute -left-1/4 top-1/4 h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgb(251_191_36/0.4),transparent_60%)] mix-blend-screen blur-2xl" />
        <div className="animate-aurora absolute -right-1/4 -top-1/4 h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgb(61_92_224/0.45),transparent_60%)] mix-blend-screen blur-2xl [animation-delay:-6s]" />
        <div className="animate-aurora absolute bottom-0 left-1/3 h-[40vmax] w-[40vmax] rounded-full bg-[radial-gradient(circle,rgb(0_149_67/0.35),transparent_60%)] mix-blend-screen blur-2xl [animation-delay:-11s]" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-24 sm:px-6 sm:pb-16">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold backdrop-blur-md"
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sun-400 shadow-[0_0_10px_#fbbf24]" />
          For LGCSE students in Lesotho
        </motion.p>

        <WordReveal
          id="hero-title"
          text="Find the course that lights up your future."
          highlight={["lights", "future"]}
          className="mt-5 max-w-4xl font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
        />

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75 }}
          className="mt-6 max-w-xl text-lg text-white/85 sm:text-xl"
        >
          Enter your grades once. See every university and college course you qualify for, your top 5 best fits, and
          the bursaries that can pay for it.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.95 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link
            href="/results"
            className="group inline-flex min-h-14 items-center gap-2 rounded-2xl bg-sun-400 px-7 py-3 text-lg font-extrabold text-brand-950 shadow-[0_0_40px_rgb(251_191_36/0.55)] transition hover:-translate-y-0.5 hover:bg-sun-300"
          >
            Enter my results
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link
            href="/universities"
            className="inline-flex min-h-14 items-center rounded-2xl border border-white/40 bg-white/10 px-6 py-3 font-bold backdrop-blur-md transition hover:bg-white/20"
          >
            Explore universities
          </Link>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.15 }}
          className="mt-12 grid max-w-2xl grid-cols-3 divide-x divide-white/15 overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl"
        >
          {stats.map((s) => (
            <li key={s.label}>
              <Link href={s.href} className="block px-3 py-4 text-center transition hover:bg-white/10 sm:px-6 sm:py-5">
                <CountUp value={s.value} className="block font-display text-3xl font-extrabold text-sun-300 sm:text-5xl" />
                <span className="text-xs font-medium text-white/80 sm:text-sm">{s.label}</span>
              </Link>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
