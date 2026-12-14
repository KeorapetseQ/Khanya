"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ButtonLink, Container } from "@/components/ui";
import { SectionHeading } from "./SectionHeading";

const CHAT = [
  { role: "user", text: "I got B in Maths and C in Physical Science. Can I study engineering?" },
  {
    role: "assistant",
    text: "Yes! You qualify for the Diploma in Civil Engineering at Lerotholi Polytechnic. For the NUL degree you'd need a B in Physical Science too — rewriting it could open that door. 💡",
  },
  { role: "user", text: "How do I pay for it?" },
  { role: "assistant", text: "Apply for the NMDS loan bursary once your results are out. Always confirm dates with NMDS." },
] as const;

export function AdvisorPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0); // number of messages shown
  const [typing, setTyping] = useState(false);
  const shown = reduce ? CHAT.length : step;

  useEffect(() => {
    if (!inView || reduce) return;
    const timers: number[] = [];
    let t = 300;
    CHAT.forEach((m, i) => {
      if (m.role === "assistant") {
        timers.push(window.setTimeout(() => setTyping(true), t));
        t += 1300;
      }
      timers.push(
        window.setTimeout(() => {
          setTyping(false);
          setStep(i + 1);
        }, t),
      );
      t += m.role === "user" ? 700 : 1100;
    });
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce]);

  return (
    <section aria-labelledby="ai-title" className="relative overflow-hidden py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-950" />
      <div aria-hidden="true" className="animate-aurora absolute -right-40 top-0 -z-10 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgb(61_92_224/0.5),transparent_60%)] blur-2xl" />
      <div aria-hidden="true" className="animate-aurora absolute -left-40 bottom-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgb(251_191_36/0.35),transparent_60%)] blur-2xl [animation-delay:-8s]" />

      <Container className="dark grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            id="ai-title"
            eyebrow="AI Advisor"
            title={
              <>
                Your personal <span className="text-sunrise">career guide</span>, any time
              </>
            }
            intro="Ask about careers, courses, applications and bursaries. The advisor knows your results and your matches, so the advice is about you."
          />
          <ButtonLink href="/advisor" variant="sun">
            Chat with the advisor <span aria-hidden="true">→</span>
          </ButtonLink>
        </div>

        <div ref={ref} className="glass rounded-[2rem] border border-white/15 p-4 shadow-2xl sm:p-6" role="img" aria-label="Example conversation with the Khanya AI Advisor">
          <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sun-300 to-ember-500 font-bold text-brand-950">
              K
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-brand-950 bg-leaf-400" />
            </span>
            <div>
              <p className="font-bold text-white">Khanya Advisor</p>
              <p className="text-xs text-white/60">Online · example chat</p>
            </div>
          </div>
          <div aria-hidden="true" className="flex min-h-[22rem] flex-col justify-end gap-3">
            <AnimatePresence initial={false}>
              {CHAT.slice(0, shown).map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto rounded-br-md bg-sun-400 text-brand-950"
                      : "rounded-bl-md bg-white/10 text-white"
                  }`}
                >
                  {m.text}
                </motion.div>
              ))}
              {typing && (
                <motion.div
                  key="typing"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex w-16 gap-1 rounded-2xl rounded-bl-md bg-white/10 px-4 py-3"
                >
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="h-2 w-2 rounded-full bg-white/70"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
