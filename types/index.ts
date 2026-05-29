// ============================================================
// CET-6 Sprint — Core TypeScript Interfaces
// ============================================================

// --- Expression Trainer ---

export type ThemeCategory = "society" | "education" | "technology" | "environment" | "culture";
export type ContentCategory = "writing" | "translation";

export interface ExpressionOption {
  en: string;
  level: "basic" | "intermediate" | "advanced";
}

export interface Phrase {
  id: string;
  chinese: string;
  expressions: ExpressionOption[];
  example: string;
  category: ContentCategory;
  theme: ThemeCategory;
  difficulty: 1 | 2 | 3;
}

// --- Vocabulary SRS ---

export interface Word {
  id: string;
  word: string;
  pronunciation: string;
  meaning: string;
  collocation: string;
  sentence: string;
  frequency: number; // 1–10, higher = more common in CET-6
}

export interface SRSEntry {
  ease: number;        // SM-2 ease factor (default 2.5)
  interval: number;    // days until next review
  nextReview: string;  // ISO date string
  repetitions: number; // number of successful reviews
}

export type ReviewResult = "know" | "unsure" | "dont-know";

// --- Writing Templates ---

export type TemplateCategory =
  | "opening"
  | "conclusion"
  | "expressing opinions"
  | "expressing advantages"
  | "expressing disadvantages"
  | "expressing reasons"
  | "expressing influence"
  | "expressing solutions"
  | "expressing examples"
  | "expressing comparison"
  | "expressing social phenomena"
  | "expressing importance"
  | "expressing trends"
  | "expressing concern"
  | "expressing responsibility"
  | "advantages-disadvantages"
  | "reasons"
  | "examples";

export interface Template {
  id: string;
  category: TemplateCategory;
  label: string;
  structure: string;
  example: string;
}

// --- User State (localStorage) ---

export interface UserProgress {
  day: number;              // current day (1–10)
  wordsReviewed: number;
  expressionsSaved: number;
  completedTasks: string[]; // task IDs completed today
}

export interface UserStreak {
  count: number;
  lastVisit: string; // ISO date of last visit
}

export interface AppState {
  progress: UserProgress;
  streak: UserStreak;
  savedExpressions: string[];           // "phraseId-expressionIndex"
  srsData: Record<string, SRSEntry>;    // wordId → SRS data
  theme: "light" | "dark";
}

// --- Task ---

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: "book-open" | "pencil" | "globe";
}
