import { useState } from 'react';
import type { Row } from '../utils/parse';
import { breakdown, MIN_GROUP, type QType } from '../utils/stats';

export default function CrossTab({ rows, types }: { rows: Row[]; types: Record<string, QType> }) {
  const groups = Object.keys(types).filter(q => types[q] === 'single');
  const choices = Object.keys(types).filter(q => ['single', 'multi', 'likert'].includes(types[q]));
  const [by, setBy] = useState('');
  const [question, setQuestion] = useState('');
  const g = groups.includes(by) ? by : groups[0];
  const q = choices.includes(question) ? question : choices.find(c => c !== g);
  if (!g || !q) return null;
  const columns = breakdown(rows, q, types[q]).map(d => d.name);
  return (
    <section className="panel overflow-x-auto">
      <h2>Compare groups</h2>
      <select value={q} onChange={e => setQuestion(e.target.value)}>{choices.map(c => <option key={c}>{c}</option>)}</select>{' '}
      by <select value={g} onChange={e => setBy(e.target.value)}>{groups.map(c => <option key={c}>{c}</option>)}</select>
      <table className="mt-3 w-full text-left text-sm">
        <thead><tr><th>{g}</th>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{breakdown(rows, g, 'single').map(({ name, count }) => {
          const cells = breakdown(rows.filter(r => r[g] === name), q, types[q]);
          return (
            <tr key={name} className="border-t"><th>{name} ({count})</th>
              {columns.map(c => <td key={c}>{count < MIN_GROUP ? 'hidden' : `${cells.find(x => x.name === c)?.percent ?? 0}%`}</td>)}
            </tr>
          );
        })}</tbody>
      </table>
    </section>
  );
}
