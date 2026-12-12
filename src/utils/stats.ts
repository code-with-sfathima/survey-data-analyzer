import type { Row } from './parse';

export type QType = 'single' | 'multi' | 'likert' | 'numeric' | 'text';
export type Filters = Record<string, string>;
/** Results for groups smaller than this are hidden to protect anonymity. */
export const MIN_GROUP = 5;

const answers = (rows: Row[], q: string) => rows.map(r => r[q] ?? '').filter(Boolean);

export function detectType(rows: Row[], q: string): QType {
  const v = answers(rows, q);
  if (v.some(x => x.includes(';') && x.length < 100)) return 'multi';
  if (v.length && v.every(x => Number.isFinite(Number(x))))
    return v.every(x => ['1', '2', '3', '4', '5'].includes(x)) ? 'likert' : 'numeric';
  const unique = new Set(v).size;
  return unique <= 12 && v.reduce((s, x) => s + x.length, 0) / (v.length || 1) < 30 ? 'single' : 'text';
}

/** Counts per option. Percentages are of people who answered. */
export function breakdown(rows: Row[], q: string, type: QType) {
  const v = answers(rows, q);
  const counts = new Map<string, number>();
  if (type === 'likert') for (const k of ['1', '2', '3', '4', '5']) counts.set(k, 0);
  for (const value of v) {
    const parts = type === 'multi' ? new Set(value.split(';').map(s => s.trim()).filter(Boolean)) : [value];
    for (const p of parts) counts.set(p, (counts.get(p) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count, percent: Math.round((count / (v.length || 1)) * 100) }));
}

export function mean(rows: Row[], q: string): number | null {
  const n = answers(rows, q).map(Number).filter(Number.isFinite);
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null;
}

export function health(rows: Row[], questions: string[]) {
  const complete = rows.filter(r => questions.every(q => r[q])).length;
  return {
    total: rows.length,
    completion: rows.length ? Math.round((complete / rows.length) * 100) : 0,
    missing: questions.map(q => ({ q, count: rows.length - answers(rows, q).length })),
  };
}

export const applyFilters = (rows: Row[], f: Filters) =>
  rows.filter(r => Object.entries(f).every(([q, v]) => !v || r[q] === v));
