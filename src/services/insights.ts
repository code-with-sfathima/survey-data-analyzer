import type { Row } from '../utils/parse';
import { breakdown, mean, type QType } from '../utils/stats';

/** To plug in an LLM later, implement this and call your own server, not the model API directly. */
export interface InsightProvider {
  generate(rows: Row[], types: Record<string, QType>): Promise<string[]>;
}

const STOP = new Set('the and was too are for with would feels very this that have has love'.split(' '));

export function keywords(texts: string[]) {
  const counts = new Map<string, number>();
  for (const t of texts)
    for (const w of new Set(t.toLowerCase().match(/\p{L}{3,}/gu) ?? []))
      if (!STOP.has(w)) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8);
}

export const ruleBased: InsightProvider = {
  async generate(rows, types) {
    return Object.entries(types).flatMap(([q, type]) => {
      const answered = rows.filter(r => r[q]).length;
      const out: string[] = [];
      if (answered < rows.length * 0.9) out.push(`${q}: ${rows.length - answered} responses are missing.`);
      if (!answered) return out;
      if (type === 'likert') {
        const m = mean(rows, q)!;
        out.push(`${q} averages ${m.toFixed(1)} out of 5${m < 3 ? ', which needs attention' : ''}.`);
      } else if (type === 'single' || type === 'multi') {
        const top = breakdown(rows, q, type).sort((a, b) => b.count - a.count)[0];
        out.push(`${q}: "${top.name}" is most common (${top.percent}%).`);
      } else if (type === 'text') {
        const words = keywords(rows.map(r => r[q] ?? '')).slice(0, 3).map(w => w[0]);
        if (words.length) out.push(`${q}: frequent words are ${words.join(', ')}.`);
      }
      return out;
    });
  },
};
