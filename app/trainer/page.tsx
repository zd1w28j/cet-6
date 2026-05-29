"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useProgress } from "@/hooks/useProgress";
import { EASE } from "@/lib/utils";
import type { Phrase, ContentCategory, ThemeCategory } from "@/types";
import phrasesData from "@/data/phrases.json";

const allPhrases = phrasesData as Phrase[];

// ─── Fisher-Yates Shuffle ─────────────────────────────────

function fisherYates<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Filters ──────────────────────────────────────────────

const categories: { key: ContentCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "writing", label: "Writing" },
  { key: "translation", label: "Translation" },
];

const themes: { key: ThemeCategory | "all"; label: string }[] = [
  { key: "all", label: "All Themes" },
  { key: "society", label: "Society" },
  { key: "education", label: "Education" },
  { key: "technology", label: "Technology" },
  { key: "environment", label: "Environment" },
  { key: "culture", label: "Culture" },
];

const levelVariant = {
  basic: "default",
  intermediate: "warning",
  advanced: "accent",
} as const;

// ─── Build queue: unseen first, then seen, each sub-group shuffled ───

function buildQueue(filtered: Phrase[], seenIds: Set<string>): Phrase[] {
  const unseen = filtered.filter((p) => !seenIds.has(p.id));
  const seen = filtered.filter((p) => seenIds.has(p.id));
  return [...fisherYates(unseen), ...fisherYates(seen)];
}

// ─── Page ─────────────────────────────────────────────────

export default function TrainerPage() {
  const [savedExpressions, setSavedExpressions] = useLocalStorage<string[]>(
    "cet6_saved",
    []
  );
  const [seenIds, setSeenIds] = useLocalStorage<string[]>("cet6_seen", []);
  const { addExpressionSaved } = useProgress();

  const seenSet = useMemo(() => new Set(seenIds), [seenIds]);

  const [catFilter, setCatFilter] = useState<ContentCategory | "all">("all");
  const [themeFilter, setThemeFilter] = useState<ThemeCategory | "all">("all");

  // ── Derived filtered list ──
  const filtered = useMemo(() => {
    let list = allPhrases;
    if (catFilter !== "all") list = list.filter((p) => p.category === catFilter);
    if (themeFilter !== "all") list = list.filter((p) => p.theme === themeFilter);
    return list;
  }, [catFilter, themeFilter]);

  // ── Queue + index state ──
  const [queue, setQueue] = useState<Phrase[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ready, setReady] = useState(false);

  // Track direction for card animation
  const directionRef = useRef<1 | -1>(1);

  // Initialize queue on mount and when filters change
  useEffect(() => {
    if (filtered.length === 0) {
      setQueue([]);
      setCurrentIndex(0);
      setReady(true);
      return;
    }
    const q = buildQueue(filtered, seenSet);
    // Pick a random starting index, biased toward unseen (first half of queue)
    const unseenCount = filtered.filter((p) => !seenSet.has(p.id)).length;
    let startIdx: number;
    if (unseenCount > 0) {
      // Random position within the unseen portion
      startIdx = Math.floor(Math.random() * unseenCount);
    } else {
      // All seen — reshuffle everything fresh
      const reshuffled = fisherYates(filtered);
      setQueue(reshuffled);
      setCurrentIndex(0);
      setReady(true);
      return;
    }
    setQueue(q);
    setCurrentIndex(startIdx);
    setReady(true);
  }, [catFilter, themeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Mark current phrase as seen ──
  useEffect(() => {
    const current = queue[currentIndex];
    if (!current) return;
    if (!seenSet.has(current.id)) {
      setSeenIds((prev) => {
        if (prev.includes(current.id)) return prev;
        return [...prev, current.id];
      });
    }
  }, [currentIndex, queue]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Derived ──
  const current = queue[currentIndex] ?? null;
  const total = queue.length;

  const unseenCount = useMemo(
    () => filtered.filter((p) => !seenSet.has(p.id)).length,
    [filtered, seenSet]
  );

  const isLast = currentIndex >= total - 1;

  // ── Navigation ──
  const next = useCallback(() => {
    if (total === 0) return;
    if (isLast) {
      // Rebuild queue: re-shuffle all filtered phrases
      const fresh = buildQueue(filtered, seenSet);
      setQueue(fresh);
      directionRef.current = 1;
      setCurrentIndex(0);
    } else {
      directionRef.current = 1;
      setCurrentIndex((i) => i + 1);
    }
  }, [isLast, total, filtered, seenSet]);

  const prev = useCallback(() => {
    if (currentIndex > 0) {
      directionRef.current = -1;
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // ── Save logic ──
  const isSaved = useCallback(
    (phraseId: string, exprIndex: number) => {
      return savedExpressions.includes(`${phraseId}-${exprIndex}`);
    },
    [savedExpressions]
  );

  const toggleSave = useCallback(
    (phraseId: string, exprIndex: number) => {
      const key = `${phraseId}-${exprIndex}`;
      setSavedExpressions((prev) => {
        if (prev.includes(key)) return prev.filter((k) => k !== key);
        addExpressionSaved();
        return [...prev, key];
      });
    },
    [setSavedExpressions, addExpressionSaved]
  );

  // ── JUMP to random unseen ──
  const jumpToRandomUnseen = useCallback(() => {
    const unseenIndices: number[] = [];
    queue.forEach((p, i) => {
      if (!seenSet.has(p.id) && i !== currentIndex) unseenIndices.push(i);
    });
    if (unseenIndices.length > 0) {
      const pick = unseenIndices[Math.floor(Math.random() * unseenIndices.length)];
      directionRef.current = pick > currentIndex ? 1 : -1;
      setCurrentIndex(pick);
    }
  }, [queue, seenSet, currentIndex]);

  // ── Keyboard ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        jumpToRandomUnseen();
      }
      if (e.key === "1" && current) toggleSave(current.id, 0);
      if (e.key === "2" && current) toggleSave(current.id, 1);
      if (e.key === "3" && current) toggleSave(current.id, 2);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev, jumpToRandomUnseen, toggleSave, current]);

  // ── Loading state ──
  if (!ready) {
    return (
      <div className="space-y-5">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-6 w-full rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-80 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  return (
    <motion.div animate={{ opacity: 1 }} className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Expression Trainer
          </h1>
          <p className="text-sm text-zinc-500">Chinese → English advanced expressions</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="accent">{savedExpressions.length} saved</Badge>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => { setCatFilter(c.key); }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                catFilter === c.key
                  ? "bg-white dark:bg-white text-black dark:text-black"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {themes.map((t) => (
            <button
              key={t.key}
              onClick={() => { setThemeFilter(t.key); }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                themeFilter === t.key
                  ? "bg-zinc-900 dark:bg-zinc-200 text-white dark:text-black"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Counter row ── */}
      {total > 0 && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">
              {currentIndex + 1} / {total}
            </span>
            <button
              onClick={jumpToRandomUnseen}
              className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
              title="Jump to random unseen phrase"
            >
              {unseenCount > 0 ? `${unseenCount} new` : "All seen"}
            </button>
          </div>
          <div className="flex gap-2">
            {current && seenSet.has(current.id) && (
              <Badge variant="default">seen</Badge>
            )}
            {current && !seenSet.has(current.id) && (
              <Badge variant="success">new</Badge>
            )}
            {current?.category && <Badge>{current.category}</Badge>}
            {current?.theme && <Badge variant="default">{current.theme}</Badge>}
          </div>
        </div>
      )}

      {/* ── Phrase Card ── */}
      <AnimatePresence mode="wait" custom={directionRef.current}>
        {total === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Card padding="lg" className="text-center py-12">
              <p className="text-lg font-medium text-zinc-500">
                No phrases match the current filters.
              </p>
              <p className="mt-2 text-sm text-zinc-400">
                Try selecting a different category or theme.
              </p>
            </Card>
          </motion.div>
        ) : current ? (
          <motion.div
            key={current.id + "-" + currentIndex}
            custom={directionRef.current}
            initial={{ opacity: 0, x: 50 * directionRef.current }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 * directionRef.current }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <Card padding="lg">
              {/* Difficulty + Seen badge */}
              <div className="mb-4 flex items-center gap-2">
                <Badge
                  variant={
                    current.difficulty === 3
                      ? "accent"
                      : current.difficulty === 2
                        ? "warning"
                        : "default"
                  }
                >
                  {current.difficulty === 1 ? "Easy" : current.difficulty === 2 ? "Medium" : "Hard"}
                </Badge>
                {seenSet.has(current.id) && (
                  <span className="text-[11px] text-zinc-500">Previously viewed</span>
                )}
              </div>

              {/* Chinese phrase */}
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
                Translate this
              </p>
              <p className="mb-6 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                {current.chinese}
              </p>

              {/* Expression options */}
              <div className="space-y-2.5">
                {current.expressions.map((expr, i) => {
                  const saved = isSaved(current.id, i);
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
                        saved
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-zinc-200 dark:border-[#1f1f1f] hover:border-zinc-400 dark:hover:border-zinc-600"
                      }`}
                    >
                      <Badge variant={levelVariant[expr.level]}>
                        {expr.level}
                      </Badge>
                      <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-white">
                        {expr.en}
                      </span>
                      <Button
                        variant={saved ? "success" : "ghost"}
                        size="sm"
                        onClick={() => toggleSave(current.id, i)}
                      >
                        {saved ? (
                          <span className="flex items-center gap-1">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3.5 w-3.5">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                            Saved
                          </span>
                        ) : (
                          "Save"
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* Example sentence */}
              <div className="mt-4 rounded-xl bg-blue-500/5 border border-blue-500/10 p-3">
                <p className="text-xs text-zinc-400">Example sentence</p>
                <p className="mt-0.5 text-sm italic leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {current.example}
                </p>
              </div>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ── Navigation ── */}
      {total > 0 && (
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            disabled={currentIndex === 0}
            onClick={prev}
          >
            Previous
          </Button>
          <Button
            variant="primary"
            size="lg"
            className="flex-1"
            onClick={next}
          >
            {isLast ? "Reshuffle & Continue" : "Next Phrase"}
          </Button>
        </div>
      )}

      {/* ── Progress dots ── */}
      {total > 1 && (
        <div className="flex justify-center gap-1.5 flex-wrap">
          {queue.slice(0, 24).map((p, i) => (
            <button
              key={p.id + "-" + i}
              onClick={() => {
                directionRef.current = i > currentIndex ? 1 : -1;
                setCurrentIndex(i);
              }}
              className={`h-1.5 rounded-full transition-all ${
                i === currentIndex
                  ? "w-6 bg-zinc-900 dark:bg-white"
                  : seenSet.has(p.id)
                    ? "w-1.5 bg-zinc-400 dark:bg-zinc-500"
                    : "w-1.5 bg-blue-400 dark:bg-blue-500"
              }`}
            />
          ))}
        </div>
      )}

      {/* ── Keyboard hints ── */}
      {current && (
        <div className="space-y-1">
          <p className="text-center text-xs text-zinc-500">
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">←</kbd>{" "}
            prev{" "}
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">→</kbd>{" "}
            next{" "}
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">Space</kbd>{" "}
            random new
          </p>
          <p className="text-center text-xs text-zinc-500">
            Save:{" "}
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">1</kbd>{" "}
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">2</kbd>{" "}
            <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">3</kbd>
          </p>
        </div>
      )}
    </motion.div>
  );
}
