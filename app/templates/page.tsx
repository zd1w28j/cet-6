"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useProgress } from "@/hooks/useProgress";
import { EASE } from "@/lib/utils";
import type { Template } from "@/types";
import templatesData from "@/data/templates.json";

const templates = templatesData as Template[];

function CopyButton({ text }: { text: string }) {
  const [clicked, setClicked] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setClicked(true);
      setTimeout(() => setClicked(false), 1500);
    } catch {
      // fallback: select and copy
    }
  }, [text]);

  return (
    <button
      onClick={copy}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
        clicked
          ? "bg-emerald-500/10 text-emerald-400"
          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      }`}
    >
      {clicked ? (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3 w-3">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          Copied
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3 w-3">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
}

const categoryLabelMap: Record<string, string> = {
  opening: "Opening",
  conclusion: "Conclusion",
  "expressing opinions": "Expressing Opinions",
  "expressing advantages": "Expressing Advantages",
  "expressing disadvantages": "Expressing Disadvantages",
  "expressing reasons": "Expressing Reasons",
  "expressing influence": "Expressing Influence",
  "expressing solutions": "Expressing Solutions",
  "expressing examples": "Expressing Examples",
  "expressing comparison": "Expressing Comparison",
  "expressing social phenomena": "Social Phenomena",
  "expressing importance": "Expressing Importance",
  "expressing trends": "Expressing Trends",
  "expressing concern": "Expressing Concern",
  "expressing responsibility": "Expressing Responsibility",
  "advantages-disadvantages": "Advantages & Disadvantages",
  reasons: "Reasons",
  examples: "Examples",
};

function getCategoryLabel(cat: string): string {
  return categoryLabelMap[cat] ?? cat;
}

export default function TemplatesPage() {
  const { completeTask } = useProgress();

  useEffect(() => {
    completeTask("templates");
  }, [completeTask]);

  const grouped = useMemo(() => {
    const map = new Map<string, Template[]>();
    templates.forEach((t) => {
      const list = map.get(t.category) ?? [];
      list.push(t);
      map.set(t.category, list);
    });
    return Array.from(map.entries()).map(([slug, items]) => ({
      slug,
      label: getCategoryLabel(slug),
      templates: items,
    }));
  }, []);

  return (
    <motion.div animate={{ opacity: 1 }} className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Writing Templates
        </h1>
        <p className="text-sm text-zinc-500">
          Reusable CET-6 writing structures — memorize these patterns and adapt them to any topic.
        </p>
      </div>

      {/* Quick-jump category pills */}
      <div className="flex flex-wrap gap-1.5">
        {grouped.map((cat) => (
          <a
            key={cat.slug}
            href={`#${cat.slug}`}
            className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            {cat.label}
          </a>
        ))}
      </div>

      {/* Template sections */}
      {grouped.map((cat) => (
        <motion.div
          key={cat.slug}
          id={cat.slug}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
            {cat.label}
            <Badge>{cat.templates.length}</Badge>
          </h2>
          <div className="space-y-3">
            {cat.templates.map((t) => (
              <Card key={t.id} hover={false}>
                {/* Header row */}
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge>{cat.label}</Badge>
                    <span className="text-xs text-zinc-500">{t.label}</span>
                  </div>
                  <CopyButton text={t.structure} />
                </div>

                {/* Structure */}
                <div className="mb-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 p-4">
                  <p className="text-xs font-medium text-zinc-400 mb-1">
                    Structure
                  </p>
                  <p className="text-sm font-semibold leading-relaxed text-zinc-900 dark:text-white">
                    {t.structure}
                  </p>
                </div>

                {/* Example */}
                <div className="rounded-xl bg-blue-500/5 border border-blue-500/10 p-4">
                  <p className="text-xs font-medium text-zinc-400 mb-1">
                    Example
                  </p>
                  <p className="text-sm italic leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {t.example}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Bottom tip */}
      <Card hover={false} className="text-center">
        <p className="text-xs text-zinc-500">
          Tip: memorize 2-3 templates per category. During the exam, adapt the
          structure to fit the specific topic — graders look for organizational
          clarity, not originality.
        </p>
      </Card>
    </motion.div>
  );
}
