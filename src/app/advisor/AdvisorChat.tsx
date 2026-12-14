"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useStudentProfile } from "@/lib/storage";
import { Markdown } from "@/components/Markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Which of my top courses leads to the best jobs in Lesotho?",
  "How do I apply for the NMDS bursary?",
  "What can I do if I almost qualify for a course?",
  "Give me study tips for rewriting Mathematics.",
];

export function AdvisorChat() {
  const profile = useStudentProfile();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError(null);
    setInput("");
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, profile }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "The advisor could not answer. Please try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((ms) => {
          const copy = ms.slice();
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, content: last.content + chunk };
          return copy;
        });
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError((err as Error).message);
        // Remove the empty assistant bubble
        setMessages((ms) => (ms[ms.length - 1]?.content ? ms : ms.slice(0, -1)));
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  const hasResults = !!profile && profile.results.length > 0;

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <div className="mb-6 flex items-start gap-4">
        <span aria-hidden="true" className="relative mt-1 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sun-300 to-ember-500 font-display text-2xl font-extrabold text-brand-950 shadow-[0_0_30px_var(--glow)]">
          K
        </span>
        <div>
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

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[90%] rounded-2xl px-4 py-2.5 sm:max-w-[80%] ${
                m.role === "user" ? "bg-brand-700 text-white" : "border border-line bg-surface text-fg"
              }`}
            >
              <span className="sr-only">{m.role === "user" ? "You said:" : "Advisor said:"}</span>
              {m.role === "assistant" ? (
                m.content ? (
                  <div className="text-[15px] leading-relaxed">
                    <Markdown text={m.content} />
                  </div>
                ) : (
                  <span className="inline-flex gap-1 py-2" aria-label="Advisor is typing">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted [animation-delay:300ms]" />
                  </span>
                )
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
            </div>
          </div>
        ))}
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
            <button type="button" onClick={stop} className="min-h-12 rounded-xl bg-fg px-4 text-bg font-semibold">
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
