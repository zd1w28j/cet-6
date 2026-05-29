"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useProgress } from "@/hooks/useProgress";
import { createSRSEntry, calculateNext, getDueWords } from "@/lib/srs";
import { EASE } from "@/lib/utils";
import type { Word, SRSEntry, ReviewResult } from "@/types";
import wordsData from "@/data/words.json";

const words = wordsData as Word[];

export default function ReviewPage() {
  const [srsData, setSRSData, srsLoaded] = useLocalStorage<Record<string, SRSEntry>>(
    "cet6_srs",
    {}
  );
  const { addWordsReviewed, completeTask } = useProgress();

  // Build the review queue from words due today
  const [queue, setQueue] = useState<string[]>([]);
  const [initialized, setInitialized] = useState(false);

  const wordMap = useMemo(() => {
    const m = new Map<string, Word>();
    words.forEach((w) => m.set(w.id, w));
    return m;
  }, []);

  // Initialize queue once srsData is loaded from localStorage
  useEffect(() => {
    if (!srsLoaded) return;
    const wordIds = words.map((w) => w.id);
    const due = getDueWords(wordIds, srsData);
    for (let i = due.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [due[i], due[j]] = [due[j], due[i]];
    }
    setQueue(due);
    setInitialized(true);
  }, [srsLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentWordId = queue[0] ?? null;
  const currentWord = currentWordId ? wordMap.get(currentWordId) ?? null : null;
  const remaining = queue.length;
  const totalDue = initialized ? queue.length : words.length;
  const reviewed = words.length - remaining;
  const progress = totalDue > 0 ? Math.round((reviewed / totalDue) * 100) : 100;
  const done = initialized && queue.length === 0;

  const recordResult = useCallback(
    (result: ReviewResult) => {
      if (!currentWordId) return;
      const prev = srsData[currentWordId] ?? createSRSEntry();
      const next = calculateNext(prev, result);
      setSRSData((d) => ({ ...d, [currentWordId]: next }));
      setQueue((q) => q.slice(1));
      addWordsReviewed(1);
      if (queue.length === 1) completeTask("words");
    },
    [currentWordId, srsData, setSRSData, addWordsReviewed, completeTask, queue.length]
  );

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (done) return;
      if (e.key === "1" || e.key === "ArrowLeft") recordResult("dont-know");
      if (e.key === "2" || e.key === "ArrowDown") recordResult("unsure");
      if (e.key === "3" || e.key === "ArrowRight") recordResult("know");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [recordResult, done]);

  if (!initialized) {
    return (
      <div className="space-y-5">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-64 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    );
  }

  return (
    <motion.div animate={{ opacity: 1 }} className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Vocabulary Review
          </h1>
          <p className="text-sm text-zinc-500">
            {done ? "All done for today!" : `${remaining} words remaining`}
          </p>
        </div>
        <Badge variant={done ? "success" : remaining < 5 ? "warning" : "default"}>
          {done ? "Done" : `${reviewed}/${totalDue}`}
        </Badge>
      </div>

      {/* Progress */}
      <ProgressBar value={progress} label="Today's Progress" showPercent />

      {/* Word Card */}
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Card padding="lg" className="text-center py-12">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-8 w-8">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
              </div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                Session Complete
              </h2>
              <p className="mt-2 text-sm text-zinc-500">
                You reviewed {reviewed} words today. Come back tomorrow for the next round.
              </p>
              <div className="mt-6 flex gap-3 text-sm text-zinc-500 justify-center">
                <div>
                  <span className="font-bold tabular-nums text-zinc-900 dark:text-white">
                    {Object.keys(srsData).length}
                  </span>{" "}
                  words in SRS
                </div>
                <div>
                  <span className="font-bold tabular-nums text-zinc-900 dark:text-white">
                    {words.length}
                  </span>{" "}
                  total
                </div>
              </div>
            </Card>
          </motion.div>
        ) : currentWord ? (
          <motion.div
            key={currentWord.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <Card padding="lg" className="text-center">
              {/* Frequency badge */}
              <Badge className="mb-4" variant="warning">
                Frequency: {currentWord.frequency}/10
              </Badge>

              {/* Word */}
              <h2 className="mb-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                {currentWord.word}
              </h2>
              <p className="mb-4 text-sm text-zinc-500">{currentWord.pronunciation}</p>

              {/* Meaning */}
              <p className="mb-4 text-lg font-medium text-zinc-600 dark:text-zinc-300">
                {currentWord.meaning}
              </p>

              {/* Collocation */}
              <div className="mb-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3">
                <p className="text-xs text-zinc-400">Collocation</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-white">
                  {currentWord.collocation}
                </p>
              </div>

              {/* Example sentence */}
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3">
                <p className="text-xs text-zinc-400">Example</p>
                <p className="text-sm italic text-zinc-600 dark:text-zinc-300">
                  {currentWord.sentence}
                </p>
              </div>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Action Buttons */}
      {!done && (
        <div className="flex gap-3">
          <Button
            variant="danger"
            size="lg"
            className="flex-1"
            onClick={() => recordResult("dont-know")}
          >
            Don&apos;t Know
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={() => recordResult("unsure")}
          >
            Unsure
          </Button>
          <Button
            variant="success"
            size="lg"
            className="flex-1"
            onClick={() => recordResult("know")}
          >
            Know
          </Button>
        </div>
      )}

      {/* Keyboard hint */}
      {!done && (
        <p className="text-center text-xs text-zinc-500">
          Keyboard: <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">1</kbd> Don&apos;t Know{" "}
          <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">2</kbd> Unsure{" "}
          <kbd className="rounded bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px]">3</kbd> Know
        </p>
      )}
    </motion.div>
  );
}
