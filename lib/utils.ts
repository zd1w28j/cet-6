// Shared animation easing (cubic bezier — smooth deceleration)
export const EASE = [0.25, 0.1, 0.25, 1] as const;

// Simple cn utility without external dependency
export function cn(...inputs: (string | boolean | undefined | null)[]): string {
  return inputs.filter(Boolean).join(" ");
}

// CET-6 exam date (June 14, 2026)
export const CET6_DATE = new Date("2026-06-14");

export function getDaysUntilCET6(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = CET6_DATE.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function getToday(): string {
  return formatDate(new Date());
}

export function getDayLabel(day: number): string {
  return `Day ${day} / 10`;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function exportAsMarkdown(groups: Record<string, string[]>): string {
  let md = "# My CET-6 Expression Bank\n\n";
  for (const [category, expressions] of Object.entries(groups)) {
    md += `## ${category}\n\n`;
    for (const expr of expressions) {
      md += `- ${expr}\n`;
    }
    md += "\n";
  }
  return md;
}

export function exportAsText(groups: Record<string, string[]>): string {
  let text = "";
  for (const [category, expressions] of Object.entries(groups)) {
    text += `[${category}]\n`;
    for (const expr of expressions) {
      text += `${expr}\n`;
    }
    text += "\n";
  }
  return text;
}

export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
