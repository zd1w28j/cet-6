"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/utils";

interface CountdownProps {
  daysLeft: number;
}

export function Countdown({ daysLeft }: CountdownProps) {
  const pct = Math.round(((17 - daysLeft) / 17) * 100);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#141414] border border-zinc-200 dark:border-[#1f1f1f] p-5"
    >
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-zinc-200 dark:bg-zinc-800">
        <motion.div
          className="h-full bg-zinc-900 dark:bg-white"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
        />
      </div>

      <div className="mt-1 flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            CET-6 Exam
          </p>
          <p className="text-3xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-white">
            {daysLeft}
          </p>
          <p className="text-sm text-zinc-500">days remaining</p>
          <p className="mt-1 text-xs text-zinc-400">June 14, 2026</p>
        </div>

        <div className="text-right">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">
            {daysLeft <= 3
              ? "Final sprint!"
              : daysLeft <= 7
                ? "Keep pushing"
                : "Stay focused"}
          </p>
          <p className="text-xs text-zinc-400">
            {daysLeft <= 3
              ? "Every expression counts now."
              : daysLeft <= 7
                ? "You're building momentum."
                : "Focus on what really matters."}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
