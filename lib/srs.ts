import type { SRSEntry, ReviewResult } from "@/types";
import { getToday } from "./utils";

const DAY_MS = 24 * 60 * 60 * 1000;

export function createSRSEntry(): SRSEntry {
  return {
    ease: 2.5,
    interval: 1,
    nextReview: getToday(),
    repetitions: 0,
  };
}

export function getNextReviewDate(interval: number): string {
  const d = new Date(Date.now() + interval * DAY_MS);
  return d.toISOString().split("T")[0];
}

export function calculateNext(entry: SRSEntry, result: ReviewResult): SRSEntry {
  let { ease, interval, repetitions } = entry;

  if (result === "know") {
    repetitions += 1;
    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 3;
    } else {
      interval = Math.round(interval * ease);
    }
    ease = Math.max(1.3, ease + 0.1);
  } else if (result === "unsure") {
    repetitions = 0;
    interval = 1;
    ease = Math.max(1.3, ease - 0.15);
  } else {
    repetitions = 0;
    interval = 1;
    ease = Math.max(1.3, ease - 0.3);
  }

  return {
    ease: Math.round(ease * 100) / 100,
    interval,
    nextReview: getNextReviewDate(interval),
    repetitions,
  };
}

// Get words due for review today (including new words)
export function getDueWords(
  wordIds: string[],
  srsData: Record<string, SRSEntry>
): string[] {
  const today = getToday();
  // Words without SRS data are new — include them
  // Words with nextReview <= today are due
  const due: string[] = [];
  const seen = new Set(Object.keys(srsData));

  for (const id of wordIds) {
    if (!seen.has(id)) {
      due.push(id); // new word
    } else if (srsData[id].nextReview <= today) {
      due.push(id);
    }
  }

  return due;
}
