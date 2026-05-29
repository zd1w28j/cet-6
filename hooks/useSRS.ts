"use client";

import { useState, useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { createSRSEntry, calculateNext, getDueWords } from "@/lib/srs";
import type { SRSEntry, ReviewResult, Word } from "@/types";

export function useSRS(words: Word[]) {
  const [srsData, setSRSData] = useLocalStorage<Record<string, SRSEntry>>(
    "cet6_srs",
    {}
  );

  const [reviewQueue, setReviewQueue] = useState<string[]>(() => {
    const wordIds = words.map((w) => w.id);
    return getDueWords(wordIds, srsData);
  });

  const currentWordId = reviewQueue[0] ?? null;
  const remaining = reviewQueue.length;

  const currentWord = useMemo(() => {
    if (!currentWordId) return null;
    return words.find((w) => w.id === currentWordId) ?? null;
  }, [currentWordId, words]);

  const recordResult = useCallback(
    (result: ReviewResult) => {
      if (!currentWordId) return;
      const prev = srsData[currentWordId] ?? createSRSEntry();
      const next = calculateNext(prev, result);
      setSRSData((d) => ({ ...d, [currentWordId]: next }));
      setReviewQueue((q) => q.slice(1));
    },
    [currentWordId, srsData, setSRSData]
  );

  const stats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const totalWords = words.length;
    const reviewed = Object.keys(srsData).length;
    const dueCount = getDueWords(
      words.map((w) => w.id),
      srsData
    ).length;
    return { totalWords, reviewed, dueCount };
  }, [words, srsData]);

  return {
    currentWord,
    remaining,
    queueSize: reviewQueue.length,
    recordResult,
    stats,
    srsData,
  };
}
