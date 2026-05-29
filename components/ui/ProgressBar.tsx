"use client";

import { motion } from "framer-motion";
import { EASE } from "@/lib/utils";

interface ProgressBarProps {
  value: number;   // 0–100
  label?: string;
  showPercent?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  label,
  showPercent = false,
  className = "",
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full ${className}`.trim()}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-sm">
          {label && (
            <span className="text-zinc-400 dark:text-zinc-400 text-zinc-500">
              {label}
            </span>
          )}
          {showPercent && (
            <span className="font-medium tabular-nums text-zinc-200 dark:text-zinc-200 text-zinc-700">
              {Math.round(clamped)}%
            </span>
          )}
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800 dark:bg-zinc-800 bg-zinc-200">
        <motion.div
          className="h-full rounded-full bg-white dark:bg-white bg-zinc-800"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: EASE }}
        />
      </div>
    </div>
  );
}
