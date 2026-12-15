"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useStudentProfile } from "@/lib/storage";
import { clearChat, sendMessage, stopMessage, useChat } from "@/lib/chat-store";
import { ChatMessages, SUGGESTIONS } from "@/components/ChatMessages";

export function AdvisorChat() {
  const profile = useStudentProfile();
  const { messages, busy, error } = useChat();
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    await sendMessage(text, profile);
    inputRef.current?.focus();
  }

  const hasResults = !!profile && profile.results.length > 0;

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <div className="mb-6 flex items-start gap-4">
        <span
          aria-hidden="true"
          className="relative mt-1 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sun-300 to-ember-500 font-display text-2xl font-extrabold text-brand-950 shadow-[0_0_30px_var(--glow)]"
        >
          K
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
            AI <span className="text-sunrise">Advisor</span>
          </h1>
          <p className="mt-1 text-muted">
            Ask about careers, courses, applications, study tips and bursaries.{" "}
            {profile !== null &&
              (hasResults ? (
                <span className="font-semibold text-leaf-700 dark:text-leaf-400">I can see your results and matches.</span>
              ) : (
                <>
                  <Link href="/results" className="font-medium text-link underline">
                    Enter your results
                  </Link>{" "}
                  for personal advice.
                </>
              ))}
          </p>
        </div>
        {messages.length > 0 && !busy && (
          <button type="button" onClick={clearChat} className="min-h-10 shrink-0 rounded-xl border border-line px-3 text-sm font-semibold text-fg hover:border-brand-500">
            New chat
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4" aria-live="polite" aria-busy={busy}>
        {messages.length === 0 && (
          <div className="rounded-3xl border border-line bg-surface p-5">
            <p className="font-semibold text-fg">Dumela! 👋 Try asking:</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => send(s)}
                    className="min-h-11 w-full rounded-2xl bg-brand-50 px-4 py-3 text-left text-sm font-medium text-brand-800 transition hover:-translate-y-0.5 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ChatMessages messages={messages} />
        <div ref={endRef} />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="sticky bottom-0 mt-4 border-t border-line bg-bg/90 pb-3 pt-3 backdrop-blur-md"
      >
        <label htmlFor="chat-input" className="sr-only">
          Your question
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            maxLength={4000}
            placeholder="Ask me anything about your studies…"
            className="max-h-40 min-h-12 flex-1 resize-y rounded-xl border border-line bg-surface px-4 py-3 text-base"
          />
          {busy ? (
            <button type="button" onClick={stopMessage} className="min-h-12 rounded-xl bg-fg px-4 font-semibold text-bg">
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="min-h-12 rounded-xl bg-brand-700 px-5 font-semibold text-white disabled:opacity-50"
            >
              Send
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">
          The advisor can make mistakes. Always confirm requirements, fees and deadlines with the institution.
        </p>
      </form>
    </div>
  );
}
