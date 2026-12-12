import { useEffect, useMemo, useState } from 'react';
import QuestionCard from './components/QuestionCard';
import CrossTab from './components/CrossTab';
import { sample } from './data/sample';
import { ruleBased } from './services/insights';
import { download, toCsv } from './utils/export';
import { parseData, type Row } from './utils/parse';
import { applyFilters, breakdown, detectType, health, MIN_GROUP, type Filters, type QType } from './utils/stats';

const detect = (rows: Row[]) => Object.fromEntries(Object.keys(rows[0]).map(q => [q, detectType(rows, q)]));

export default function App() {
  const [rows, setRows] = useState<Row[]>(sample);
  const [types, setTypes] = useState<Record<string, QType>>(() => detect(sample));
  const [filters, setFilters] = useState<Filters>({});
  const [error, setError] = useState('');
  const [pasted, setPasted] = useState('');
  const [insights, setInsights] = useState<string[]>([]);
  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);
  const visible = filtered.length >= MIN_GROUP;
  const summary = health(filtered, Object.keys(types));

  useEffect(() => { ruleBased.generate(filtered, types).then(setInsights); }, [filtered, types]);

  function load(next: Row[]) {
    setRows(next); setTypes(detect(next)); setFilters({}); setError('');
  }
  function loadText(text: string) {
    try { load(parseData(text)); } catch (e) { setError((e as Error).message); }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-4">
      <h1 className="text-3xl font-semibold">Survey Data Analyzer</h1>
      <section className="panel no-print space-y-2">
        <label className="file">Upload CSV or JSON
          <input type="file" accept=".csv,.json" className="sr-only" onChange={async e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) loadText(await file.text());
          }} />
        </label>{' '}
        <button onClick={() => load(sample)}>Load sample survey</button>
        <textarea className="block w-full border p-2" rows={3} placeholder="Or paste CSV or JSON here" value={pasted} onChange={e => setPasted(e.target.value)} />
        <button onClick={() => loadText(pasted)}>Analyze pasted data</button>
        {error && <p role="alert" className="text-red-700">{error}</p>}
      </section>
      <section className="panel flex flex-wrap gap-3">
        {Object.keys(types).filter(q => types[q] === 'single').map(q => (
          <label key={q}>{q}{filters[q] ? `: ${filters[q]}` : ''}{' '}
            <select value={filters[q] ?? ''} onChange={e => setFilters({ ...filters, [q]: e.target.value })}>
              <option value="">All</option>
              {breakdown(rows, q, 'single').map(o => <option key={o.name}>{o.name}</option>)}
            </select>
          </label>
        ))}
        <button onClick={() => setFilters({})}>Clear filters</button>
      </section>
      {!visible ? (
        <p className="panel">{filtered.length === 0 ? 'No responses match these filters.' : `Results are hidden for groups under ${MIN_GROUP} people.`} Change or clear the filters.</p>
      ) : <>
        <section className="panel">
          <h2>Data health</h2>
          <p className="text-xl">{summary.total} responses, {summary.completion}% complete</p>
          <p className="text-sm">Missing: {summary.missing.map(m => `${m.q} ${m.count}`).join(', ')}</p>
          {summary.total < 30 && <p className="text-amber-700">Small sample: treat differences with caution.</p>}
        </section>
        <section className="panel"><h2>Key takeaways</h2><ul className="list-disc pl-5">{insights.map(i => <li key={i}>{i}</li>)}</ul></section>
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(types).map(([q, type]) => <QuestionCard key={q} q={q} type={type} rows={filtered} onType={t => {
            setTypes({ ...types, [q]: t }); setFilters({ ...filters, [q]: '' });
          }} />)}
        </div>
        <CrossTab rows={filtered} types={types} />
        <div className="space-x-2">
          <button onClick={() => download('filtered.csv', toCsv(filtered), 'text/csv')}>Export CSV</button>
          <button onClick={() => download('summary.json', JSON.stringify({ filters, summary, insights }, null, 2), 'application/json')}>Export summary</button>
          <button onClick={() => window.print()}>Print report</button>
        </div>
      </>}
    </main>
  );
}
