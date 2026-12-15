"use client";

/**
 * Shared AI Advisor conversation.
 * Used by the floating advisor bar and the full /advisor page, so the chat continues
 * when the student moves between pages. Kept for the browser tab (sessionStorage).
 */
import { useSyncExternalStore } from "react";
import type { StudentProfile } from "./types";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatState {
  messages: ChatMessage[];
  busy: boolean;
  error: string | null;
}

const KEY = "khanya.chat.v1";
const MAX_SAVED = 40;

let state: ChatState = { messages: [], busy: false, error: null };
let loaded = false;
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

const SERVER_STATE: ChatState = { messages: [], busy: false, error: null };

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const data = raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    const messages = Array.isArray(data)
      ? data.filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content)
      : [];
    state = { ...state, messages };
  } catch {
    // ignore broken storage
  }
}

function set(next: Partial<ChatState>) {
  state = { ...state, ...next };
  if (next.messages && !state.busy) {
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(state.messages.slice(-MAX_SAVED)));
    } catch {
      // storage full or blocked — the chat still works for this page
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  load();
  return state;
}

export function useChat(): ChatState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

export async function sendMessage(text: string, profile: StudentProfile | null): Promise<void> {
  const content = text.trim();
  if (!content || state.busy) return;
  const history: ChatMessage[] = [...state.messages, { role: "user", content }];
  set({ messages: [...history, { role: "assistant", content: "" }], busy: true, error: null });

  controller = new AbortController();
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
      const msgs = state.messages.slice();
      const last = msgs[msgs.length - 1];
      msgs[msgs.length - 1] = { ...last, content: last.content + chunk };
      set({ messages: msgs });
    }
  } catch (err) {
    if ((err as Error).name !== "AbortError") {
      const msgs = state.messages;
      // Remove the empty assistant bubble
      set({
        error: (err as Error).message,
        messages: msgs[msgs.length - 1]?.content ? msgs : msgs.slice(0, -1),
      });
    }
  } finally {
    controller = null;
    const msgs = state.messages;
    set({ busy: false, messages: msgs[msgs.length - 1]?.content ? msgs : msgs.slice(0, -1) });
  }
}

export function stopMessage() {
  controller?.abort();
}

export function clearChat() {
  controller?.abort();
  set({ messages: [], error: null });
}
