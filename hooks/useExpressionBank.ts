"use client";

import { useMemo, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type { Phrase, ThemeCategory } from "@/types";
import phrasesData from "@/data/phrases.json";

const allPhrases = phrasesData as Phrase[];

export interface SavedExpression {
  key: string;          // "p1-0"
  phraseId: string;
  exprIndex: number;
  chinese: string;
  english: string;
  level: "basic" | "intermediate" | "advanced";
  example: string;
  theme: ThemeCategory;
  difficulty: 1 | 2 | 3;
}

const themeLabels: Record<ThemeCategory, string> = {
  society: "Society & Current Affairs",
  education: "Education",
  technology: "Technology & Innovation",
  environment: "Environment",
  culture: "Culture & Tradition",
};

export function useExpressionBank() {
  const [savedKeys, setSavedKeys, loaded] = useLocalStorage<string[]>(
    "cet6_saved",
    []
  );

  // Build full expression data from saved keys
  const savedExpressions = useMemo(() => {
    const phraseMap = new Map<string, Phrase>();
    allPhrases.forEach((p) => phraseMap.set(p.id, p));

    const result: SavedExpression[] = [];
    for (const key of savedKeys) {
      const [phraseId, idxStr] = key.split("-");
      const exprIndex = Number(idxStr);
      const phrase = phraseMap.get(phraseId);
      if (!phrase || !phrase.expressions[exprIndex]) continue;
      result.push({
        key,
        phraseId,
        exprIndex,
        chinese: phrase.chinese,
        english: phrase.expressions[exprIndex].en,
        level: phrase.expressions[exprIndex].level,
        example: phrase.example,
        theme: phrase.theme,
        difficulty: phrase.difficulty,
      });
    }
    return result;
  }, [savedKeys]);

  // Group by theme
  const grouped = useMemo(() => {
    const groups = new Map<string, SavedExpression[]>();
    for (const expr of savedExpressions) {
      const label = themeLabels[expr.theme] ?? expr.theme;
      const existing = groups.get(label);
      if (existing) {
        existing.push(expr);
      } else {
        groups.set(label, [expr]);
      }
    }
    return [...groups.entries()].map(([label, expressions]) => ({
      label,
      expressions,
    }));
  }, [savedExpressions]);

  const removeExpression = useCallback(
    (key: string) => {
      setSavedKeys((prev) => prev.filter((k) => k !== key));
    },
    [setSavedKeys]
  );

  const exportMarkdown = useCallback(() => {
    let md = "# My CET-6 Expression Bank\n\n";
    for (const { label, expressions } of grouped) {
      md += `## ${label}\n\n`;
      for (const expr of expressions) {
        md += `- **${expr.chinese}** → ${expr.english} *(level: ${expr.level})*\n`;
      }
      md += "\n";
    }
    return md;
  }, [grouped]);

  const exportText = useCallback(() => {
    let text = "";
    for (const { label, expressions } of grouped) {
      text += `[${label}]\n`;
      for (const expr of expressions) {
        text += `${expr.chinese} → ${expr.english}\n`;
      }
      text += "\n";
    }
    return text;
  }, [grouped]);

  return {
    savedExpressions,
    grouped,
    savedCount: savedExpressions.length,
    loaded,
    removeExpression,
    exportMarkdown,
    exportText,
  };
}
