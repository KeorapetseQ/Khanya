"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_PROFILE, parseProfile } from "./profile";
import type { StudentProfile } from "./types";

export { EMPTY_PROFILE };

const KEY = "khanya.profile.v1";

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: StudentProfile } | null = null;

function getSnapshot(): StudentProfile {
  const raw = window.localStorage.getItem(KEY);
  if (cache && cache.raw === raw) return cache.value;
  cache = { raw, value: parseProfile(raw) };
  return cache.value;
}

function getServerSnapshot(): StudentProfile | null {
  return null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveProfile(profile: StudentProfile): void {
  window.localStorage.setItem(KEY, JSON.stringify(profile));
  listeners.forEach((l) => l());
}

export function clearProfile(): void {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

/** The saved student profile. `null` while loading (server render / first paint). */
export function useStudentProfile(): StudentProfile | null {
  return useSyncExternalStore<StudentProfile | null>(subscribe, getSnapshot, getServerSnapshot);
}
