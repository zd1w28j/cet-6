"use client";

import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { getProgress, getStreak } from "@/lib/storage";
import { getToday } from "@/lib/utils";
import type { UserProgress, UserStreak } from "@/types";

export function useProgress() {
  const [progress, setProgress, loaded] = useLocalStorage<UserProgress>(
    "cet6_progress",
    getProgress()
  );
  const [streak, setStreak] = useLocalStorage<UserStreak>(
    "cet6_streak",
    getStreak()
  );

  const checkIn = useCallback(() => {
    const today = getToday();
    setStreak((prev) => {
      if (prev.lastVisit === today) return prev;
      const yesterday = new Date(Date.now() - 86400000)
        .toISOString()
        .split("T")[0];
      const isConsecutive = prev.lastVisit === yesterday;
      const newCount = isConsecutive ? prev.count + 1 : 1;
      setProgress((p) => ({
        ...p,
        day: newCount,
        completedTasks: [],
      }));
      return {
        count: newCount,
        lastVisit: today,
      };
    });
  }, [setStreak, setProgress]);

  const completeTask = useCallback(
    (taskId: string) => {
      setProgress((prev) => {
        if (prev.completedTasks.includes(taskId)) return prev;
        return {
          ...prev,
          completedTasks: [...prev.completedTasks, taskId],
        };
      });
    },
    [setProgress]
  );

  const addExpressionSaved = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      expressionsSaved: prev.expressionsSaved + 1,
    }));
  }, [setProgress]);

  const addWordsReviewed = useCallback(
    (count: number) => {
      setProgress((prev) => ({
        ...prev,
        wordsReviewed: prev.wordsReviewed + count,
      }));
    },
    [setProgress]
  );

  return {
    progress,
    streak,
    loaded,
    checkIn,
    completeTask,
    addExpressionSaved,
    addWordsReviewed,
  };
}
