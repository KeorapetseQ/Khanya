"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useStudentProfile } from "@/lib/storage";
import { clearChat, sendMessage, stopMessage, useChat } from "@/lib/chat-store";
import { ChatMessages, SUGGESTIONS } from "./ChatMessages";

/**
 * Floating "Ask the AI Advisor" bar at the bottom centre of every page.
 * Typing opens a chat panel above it. The conversation is shared with the /advisor page.
 */
export function FloatingAdvisor() {
  const pathname = usePathname();
  const profile = useStudentProfile();
  const { messages, busy, error } = useChat();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view while the panel is open
  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  // The full advisor page already has the chat
  if (pathname.startsWith("/advisor")) return null;

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    setOpen(true);
    await sendMessage(text, profile);
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          inputRef.current?.focus();
        }
      }}
    >
      <div className="pointer-events-auto w-full max-w-xl">
        <AnimatePresence>
          {open && (
            <motion.section
              key="panel"
              id="floating-advisor-panel"
              aria-label="AI Advisor chat"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="mb-3 flex max-h-[min(65dvh,560px)] flex-col overflow-hidden rounded-3xl border border-line bg-bg/95 shadow-[0_24px_80px_-20px_rgb(0_0_0/0.45)] backdrop-blur-xl"
            >
              <header className="flex items-center gap-3 border-b border-line px-4 py-3">
                <span
                  aria-hidden="true"
                  className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sun-300 to-ember-500 font-display font-extrabold text-brand-950"
                >
                  K
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg bg-leaf-400" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-fg">Khanya AI Advisor</p>
                  <p className="truncate text-xs text-muted">
                    {profile && profile.results.length > 0 ? "I can see your results and matches" : "Ask about courses, careers and bursaries"}
                  </p>
                </div>
                <Link href="/advisor" className="rounded-lg px-2 py-1.5 text-xs font-semibold text-link hover:underline">
                  Full page
                </Link>
                {messages.length > 0 && !busy && (
                  <button type="button" onClick={clearChat} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-muted hover:text-fg">
                    New chat
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Minimise chat"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-fg hover:bg-surface-2"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              </header>

              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite" aria-busy={busy}>
                {messages.length === 0 ? (
                  <div>
                    <p className="text-sm font-semibold text-fg">Dumela! 👋 Try asking:</p>
                    <ul className="mt-3 space-y-2">
                      {SUGGESTIONS.map((s) => (
                        <li key={s}>
                          <button
                            type="button"
                            onClick={() => send(s)}
                            className="w-full rounded-2xl bg-brand-50 px-4 py-2.5 text-left text-sm font-medium text-brand-800 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                          >
                            {s}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <ChatMessages messages={messages} compact />
                )}
                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </p>
                )}
              </div>
              <p className="border-t border-line px-4 py-2 text-[11px] text-muted">
                The advisor can make mistakes. Confirm requirements, fees and deadlines with the institution.
              </p>
            </motion.section>
          )}
        </AnimatePresence>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="group relative flex items-center gap-2 rounded-full border border-line bg-bg/90 p-1.5 pl-4 shadow-[0_12px_40px_-10px_rgb(0_0_0/0.35),0_0_0_1px_rgb(251_191_36/0.15)] backdrop-blur-xl transition focus-within:shadow-[0_12px_40px_-10px_rgb(0_0_0/0.35),0_0_30px_var(--glow)]"
        >
          {/* soft sunrise glow so the bar stands out on any page */}
          <span aria-hidden="true" className="pointer-events-none absolute -inset-px -z-10 rounded-full bg-gradient-to-r from-sun-300/40 via-ember-500/25 to-leaf-500/30 blur-md" />
          <span aria-hidden="true" className="text-lg">✨</span>
          <label htmlFor="floating-advisor-input" className="sr-only">
            Ask the AI Advisor
          </label>
          <input
            id="floating-advisor-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setOpen(true)}
            maxLength={4000}
            autoComplete="off"
            aria-controls="floating-advisor-panel"
            placeholder={messages.length > 0 && !open ? "Continue your chat with the AI Advisor…" : "Ask the AI Advisor anything…"}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-muted focus-visible:outline-none"
          />
          {busy ? (
            <button
              type="button"
              onClick={stopMessage}
              aria-label="Stop answer"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fg text-bg"
            >
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm bg-bg" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send question"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sun-400 text-brand-950 shadow-[0_0_16px_var(--glow)] transition hover:bg-sun-300 disabled:bg-surface-2 disabled:text-muted disabled:shadow-none"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
