import type { AppState, UserProgress, UserStreak, SRSEntry } from "@/types";

const KEYS = {
  progress: "cet6_progress",
  streak: "cet6_streak",
  savedExpressions: "cet6_saved",
  srsData: "cet6_srs",
  theme: "cet6_theme",
  seenPhrases: "cet6_seen",
} as const;

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable — silently fail
  }
}

// --- Progress ---

export function getProgress(): UserProgress {
  return getItem<UserProgress>(KEYS.progress, {
    day: 1,
    wordsReviewed: 0,
    expressionsSaved: 0,
    completedTasks: [],
  });
}

export function setProgress(p: UserProgress): void {
  setItem(KEYS.progress, p);
}

// --- Streak ---

export function getStreak(): UserStreak {
  return getItem<UserStreak>(KEYS.streak, { count: 0, lastVisit: "" });
}

export function setStreak(s: UserStreak): void {
  setItem(KEYS.streak, s);
}

// --- Saved Expressions ---

export function getSavedExpressions(): string[] {
  return getItem<string[]>(KEYS.savedExpressions, []);
}

export function setSavedExpressions(list: string[]): void {
  setItem(KEYS.savedExpressions, list);
}

// --- SRS Data ---

export function getSRSData(): Record<string, SRSEntry> {
  return getItem<Record<string, SRSEntry>>(KEYS.srsData, {});
}

export function setSRSData(data: Record<string, SRSEntry>): void {
  setItem(KEYS.srsData, data);
}

// --- Theme ---

export function getTheme(): "light" | "dark" {
  return getItem<"light" | "dark">(KEYS.theme, "dark");
}

export function setTheme(theme: "light" | "dark"): void {
  setItem(KEYS.theme, theme);
}
