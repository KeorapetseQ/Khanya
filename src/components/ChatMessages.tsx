"use client";

import type { ChatMessage } from "@/lib/chat-store";
import { Markdown } from "./Markdown";

export const SUGGESTIONS = [
  "Which of my top courses leads to the best jobs in Lesotho?",
  "How do I apply for the NMDS bursary?",
  "What can I do if I almost qualify for a course?",
  "Give me study tips for rewriting Mathematics.",
];

/** Chat bubbles shared by the floating advisor and the full advisor page. */
export function ChatMessages({ messages, compact = false }: { messages: ChatMessage[]; compact?: boolean }) {
  return (
    <>
      {messages.map((m, i) => (
        <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div
            className={`rounded-2xl px-4 py-2.5 ${compact ? "max-w-[88%]" : "max-w-[90%] sm:max-w-[80%]"} ${
              m.role === "user" ? "rounded-br-md bg-brand-700 text-white" : "rounded-bl-md border border-line bg-surface text-fg"
            }`}
          >
            <span className="sr-only">{m.role === "user" ? "You said:" : "Advisor said:"}</span>
            {m.role === "assistant" ? (
              m.content ? (
                <div className={`${compact ? "text-sm" : "text-[15px]"} leading-relaxed`}>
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
              <p className={`whitespace-pre-wrap ${compact ? "text-sm" : ""}`}>{m.content}</p>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
