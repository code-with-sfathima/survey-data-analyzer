import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Row } from '../utils/parse';
import { breakdown, mean, type QType } from '../utils/stats';
import { keywords } from '../services/insights';

interface Props { q: string; type: QType; rows: Row[]; onType: (t: QType) => void }

export default function QuestionCard({ q, type, rows, onType }: Props) {
  const texts = rows.map(r => r[q]).filter(Boolean);
  const data = type === 'text' || type === 'numeric' ? [] : breakdown(rows, q, type);
  const avg = mean(rows, q);
  return (
    <section className="panel">
      <div className="flex justify-between gap-2"><h2>{q}</h2>
        <select value={type} onChange={e => onType(e.target.value as QType)} aria-label={`Type of ${q}`}>
          {['single', 'multi', 'likert', 'numeric', 'text'].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      {(type === 'numeric' || type === 'likert') && <p>Average: {avg?.toFixed(2) ?? 'no numeric answers'} ({texts.length} answers)</p>}
      {data.length > 0 && <>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data}><XAxis dataKey="name" /><YAxis allowDecimals={false} width={30} /><Tooltip /><Bar dataKey="count" fill="#1f6f8b" /></BarChart>
        </ResponsiveContainer>
        <p className="text-sm">{data.map(d => `${d.name}: ${d.count} (${d.percent}%)`).join(', ')}</p>
      </>}
      {type === 'numeric' && texts.length > 0 && <p>Range: {Math.min(...texts.map(Number))} to {Math.max(...texts.map(Number))}</p>}
      {type === 'text' && <>
        <p className="mb-2">{keywords(texts).map(([w, n]) => `${w} (${n})`).join(', ')}</p>
        <ul className="max-h-40 overflow-auto text-sm">{texts.map((t, i) => <li key={i} className="border-t py-1">{t}</li>)}</ul>
      </>}
    </section>
  );
}
