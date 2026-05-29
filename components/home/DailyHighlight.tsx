"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { EASE } from "@/lib/utils";

interface HighlightProps {
  chinese: string;
  english: string;
  example: string;
  category: string;
}

export function DailyHighlight({ chinese, english, example, category }: HighlightProps) {
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay: 0.2 }}
      className="rounded-2xl bg-white dark:bg-[#141414] border border-zinc-200 dark:border-[#1f1f1f] p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <Badge variant="accent">Daily Highlight</Badge>
        <span className="text-xs text-zinc-400">{category}</span>
      </div>

      <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
        Expression
      </p>
      <p className="mb-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
        {chinese}
      </p>

      <div className="mb-4 rounded-xl bg-blue-500/5 border border-blue-500/10 p-4">
        <p className="text-xs text-zinc-400">English equivalent</p>
        <p className="mt-0.5 text-base font-semibold text-blue-600 dark:text-blue-400">
          {english}
        </p>
      </div>

      <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-4">
        <p className="text-xs text-zinc-400">Example sentence</p>
        <p className="mt-0.5 text-sm italic leading-relaxed text-zinc-600 dark:text-zinc-300">
          {example}
        </p>
      </div>
    </motion.div>
  );
}
