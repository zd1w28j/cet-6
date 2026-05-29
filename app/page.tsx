"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { Button } from "@/components/ui/Button";
import { useProgress } from "@/hooks/useProgress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Countdown } from "@/components/home/Countdown";
import { StreakCard } from "@/components/home/StreakCard";
import { DailyHighlight } from "@/components/home/DailyHighlight";
import { getDaysUntilCET6, getDayLabel, EASE } from "@/lib/utils";
import type { SVGProps } from "react";
import type { SRSEntry } from "@/types";

// ─── SVG Icons ────────────────────────────────────────────

function IconWords(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconTrainer(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
    </svg>
  );
}

function IconTemplates(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );
}

function IconChevronRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

// ─── Task definitions (targets are populated from real data) ──

const colorMap = {
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    ring: "text-emerald-500",
    badge: "success" as const,
  },
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    ring: "text-blue-500",
    badge: "accent" as const,
  },
  violet: {
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    ring: "text-violet-500",
    badge: "accent" as const,
  },
};

// ─── Page ─────────────────────────────────────────────────

export default function Dashboard() {
  const { progress, streak, checkIn } = useProgress();
  const [srsData] = useLocalStorage<Record<string, SRSEntry>>("cet6_srs", {});
  const daysLeft = getDaysUntilCET6();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    checkIn();
  }, [checkIn]);

  const srsCount = Object.keys(srsData).length;

  const dailyTasks = useMemo(() => [
    {
      id: "words",
      title: "Vocabulary Review",
      subtitle: "200 high-frequency CET-6 words",
      href: "/review",
      Icon: IconWords,
      target: 200,
      done: srsCount,
      color: "emerald" as const,
    },
    {
      id: "expressions",
      title: "Expression Trainer",
      subtitle: "Chinese → English advanced patterns",
      href: "/trainer",
      Icon: IconTrainer,
      target: 20,
      done: progress.expressionsSaved,
      color: "blue" as const,
    },
    {
      id: "templates",
      title: "Writing Templates",
      subtitle: "Reusable essay structures",
      href: "/templates",
      Icon: IconTemplates,
      target: 1,
      done: progress.completedTasks.includes("templates") ? 1 : 0,
      color: "violet" as const,
    },
  ], [srsCount, progress.expressionsSaved, progress.completedTasks]);

  const completedCount = dailyTasks.filter((t) => t.done >= t.target).length;
  const taskPct = Math.round((completedCount / dailyTasks.length) * 100);

  return (
    <motion.div
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="space-y-4"
    >
      {/* ── Header ── */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-400">
            CET-6 Sprint
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {getDayLabel(progress.day)}
          </h1>
        </div>
        <CircularProgress
          value={mounted ? taskPct : 0}
          size={52}
          strokeWidth={3.5}
          label={mounted ? `${taskPct}%` : "—"}
        />
      </div>

      {/* ── Streak + Countdown row ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StreakCard count={mounted ? streak.count : 0} />
        <Countdown daysLeft={daysLeft} />
      </div>

      {/* ── Daily Progress ── */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            Daily Progress
          </h2>
          <Badge variant={taskPct === 100 ? "success" : "default"}>
            {completedCount}/{dailyTasks.length} tasks
          </Badge>
        </div>

        <ProgressBar value={mounted ? taskPct : 0} showPercent />

        <div className="flex gap-6 text-sm">
          <div>
            <p className="text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
              {mounted ? progress.wordsReviewed : "—"}
            </p>
            <p className="text-xs text-zinc-400">words reviewed</p>
          </div>
          <div>
            <p className="text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
              {mounted ? progress.expressionsSaved : "—"}
            </p>
            <p className="text-xs text-zinc-400">expressions saved</p>
          </div>
          <div>
            <p className="text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
              {mounted ? streak.count : "—"}
            </p>
            <p className="text-xs text-zinc-400">day streak</p>
          </div>
        </div>
      </Card>

      {/* ── Task Cards ── */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-400">
          Today&apos;s Tasks
        </h2>
        <div className="space-y-3">
          {dailyTasks.map((task) => {
            const colors = colorMap[task.color];
            const taskPercent = Math.round((task.done / task.target) * 100);

            return (
              <Link key={task.id} href={task.href} className="block group">
                <Card>
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colors.bg} ${colors.text}`}
                    >
                      <task.Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-zinc-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-zinc-400 truncate">
                        {task.subtitle}
                      </p>
                      <div className="mt-2">
                        <ProgressBar value={taskPercent} />
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {task.done}/{task.target} done
                      </p>
                    </div>

                    <div className="shrink-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 transition-colors group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 group-hover:text-zinc-600 dark:group-hover:text-zinc-300">
                        <IconChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Continue Sprint CTA ── */}
      <div>
        <Link href={completedCount < dailyTasks.length ? "/review" : "/trainer"}>
          <Button size="lg" className="w-full h-14 text-base tracking-wide">
            {completedCount === 0
              ? "Start Today's Sprint"
              : completedCount < dailyTasks.length
                ? "Continue Sprint"
                : "All Done — Review Expressions"}
          </Button>
        </Link>
      </div>

      {/* ── Daily Highlight ── */}
      <DailyHighlight
        chinese="发挥重要作用"
        english="play a vital role in"
        example="Technology plays a vital role in modern education, reshaping how students access and process information."
        category="Writing — Expressing Importance"
      />

      <div className="h-2" />
    </motion.div>
  );
}
