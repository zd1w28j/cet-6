"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/utils";

interface StreakCardProps {
  count: number;
}

function FlameIcon({ active }: { active: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-6 w-6"
      animate={active ? { scale: [1, 1.15, 1] } : {}}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <motion.path
        d="M12 2C12 2 8 8 8 12a4 4 0 108 0c0-4-4-10-4-10z"
        fill="currentColor"
        className={active ? "text-amber-400" : "text-zinc-600"}
        animate={active ? { opacity: [0.7, 1, 0.7] } : {}}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M12 19a7 7 0 01-7-7c0-3 2.5-6.5 7-10 4.5 3.5 7 7 7 10a7 7 0 01-7 7z"
        stroke="currentColor"
        strokeWidth={1.5}
        className={active ? "text-amber-400" : "text-zinc-600"}
      />
    </motion.svg>
  );
}

export function StreakCard({ count }: StreakCardProps) {
  const active = count > 0;

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay: 0.1 }}
      className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#141414] border border-zinc-200 dark:border-[#1f1f1f] p-5"
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            active
              ? "bg-amber-500/10"
              : "bg-zinc-100 dark:bg-zinc-800"
          }`}
        >
          <FlameIcon active={active} />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Streak
          </p>
          <p className="text-2xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-white">
            {count}
            <span className="ml-1 text-base font-normal text-zinc-400">days</span>
          </p>
          <p className="text-xs text-zinc-500">
            {active
              ? count >= 7
                ? "Unstoppable! Keep the fire burning."
                : count >= 3
                  ? "Building momentum. Don't stop now."
                  : "Great start. Come back tomorrow."
              : "Start your streak today."}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
