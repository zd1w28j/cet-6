"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useExpressionBank } from "@/hooks/useExpressionBank";
import { downloadFile } from "@/lib/utils";
import { EASE } from "@/lib/utils";
import type { SavedExpression } from "@/hooks/useExpressionBank";

const levelVariant = {
  basic: "default",
  intermediate: "warning",
  advanced: "accent",
} as const;

function ExpressionRow({
  expr,
  onRemove,
}: {
  expr: SavedExpression;
  onRemove: (key: string) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="group flex items-center gap-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 px-3 py-2.5"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-bold text-zinc-900 dark:text-white">
            {expr.chinese}
          </span>
          <Badge variant={levelVariant[expr.level]}>{expr.level}</Badge>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 truncate">
          {expr.english}
        </p>
      </div>
      <button
        onClick={() => onRemove(expr.key)}
        className="shrink-0 rounded-lg p-1.5 text-zinc-400 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
        title="Remove"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}

export default function BankPage() {
  const {
    grouped,
    savedCount,
    loaded,
    removeExpression,
    exportMarkdown,
    exportText,
  } = useExpressionBank();

  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return grouped;
    const q = search.toLowerCase();
    return grouped
      .map((g) => ({
        ...g,
        expressions: g.expressions.filter(
          (e) =>
            e.chinese.includes(q) ||
            e.english.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.expressions.length > 0);
  }, [grouped, search]);

  const handleCopyAll = useCallback(async () => {
    const text = exportText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }, [exportText]);

  const handleExportMD = useCallback(() => {
    downloadFile(exportMarkdown(), "cet6-expressions.md", "text/markdown");
  }, [exportMarkdown]);

  const handleExportTXT = useCallback(() => {
    downloadFile(exportText(), "cet6-expressions.txt", "text/plain");
  }, [exportText]);

  return (
    <motion.div animate={{ opacity: 1 }} className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Expression Bank
          </h1>
          <p className="text-sm text-zinc-500">Your saved CET-6 expressions</p>
        </div>
        <Badge variant={savedCount > 0 ? "accent" : "default"}>
          {savedCount} saved
        </Badge>
      </div>

      {/* Search + Export */}
      <div className="space-y-3">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expressions..."
            className="w-full rounded-xl border border-zinc-200 dark:border-[#1f1f1f] bg-white dark:bg-[#141414] pl-10 pr-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyAll}
            disabled={savedCount === 0}
          >
            {copied ? "Copied!" : "Copy All"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportMD}
            disabled={savedCount === 0}
          >
            Export .md
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportTXT}
            disabled={savedCount === 0}
          >
            Export .txt
          </Button>
        </div>
      </div>

      {/* Content */}
      {!loaded ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-zinc-200 dark:border-[#1f1f1f] p-5 space-y-3">
              <div className="h-4 w-32 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-10 w-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-10 w-3/4 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <Card padding="lg" className="text-center py-16">
            {search ? (
              <>
                <div className="mb-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-8 w-8">
                      <circle cx="11" cy="11" r="8" />
                      <path d="M21 21l-4.35-4.35" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  No results found
                </h2>
                <p className="mt-2 text-sm text-zinc-500">
                  Try a different search term.
                </p>
              </>
            ) : (
              <>
                <div className="mb-4 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-8 w-8">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Your expression bank is empty
                </h2>
                <p className="mt-2 text-sm text-zinc-500 max-w-xs mx-auto">
                  Head over to the{" "}
                  <a href="/trainer" className="text-blue-500 underline underline-offset-2">
                    Trainer
                  </a>{" "}
                  and start saving advanced expressions for CET-6 writing and translation.
                </p>
                <div className="mt-6">
                  <a href="/trainer">
                    <Button variant="primary" size="md">
                      Go to Trainer
                    </Button>
                  </a>
                </div>
              </>
            )}
          </Card>
        </motion.div>
      ) : (
        <div className="space-y-5">
          <AnimatePresence>
            {filtered.map((group) => (
              <motion.div
                key={group.label}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <Card>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {group.label}
                    <Badge>{group.expressions.length}</Badge>
                  </h3>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {group.expressions.map((expr) => (
                        <ExpressionRow
                          key={expr.key}
                          expr={expr}
                          onRemove={removeExpression}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
