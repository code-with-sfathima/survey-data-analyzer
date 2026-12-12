import Papa from 'papaparse';

export type Row = Record<string, string>;

/** Parses CSV text or a JSON array of objects. Throws a readable error. */
export function parseData(text: string): Row[] {
  const input = text.replace(/^\uFEFF/, '').trim();
  if (!input) throw new Error('The file is empty. Choose a file with a header row and data.');
  let rows: Row[];
  if (input[0] === '[' || input[0] === '{') {
    let data: unknown;
    try { data = JSON.parse(input); } catch { throw new Error('Invalid JSON. Check commas and quotes.'); }
    if (!Array.isArray(data) || !data.every(r => r && typeof r === 'object' && !Array.isArray(r)))
      throw new Error('JSON must be an array of objects.');
    const keys = [...new Set(data.flatMap(r => Object.keys(r as object)))];
    rows = (data as Record<string, unknown>[]).map(r => Object.fromEntries(
      keys.map(k => [k, Array.isArray(r[k]) ? (r[k] as unknown[]).join(';') : String(r[k] ?? '').trim()])));
  } else {
    const result = Papa.parse<Row>(input, { header: true, skipEmptyLines: 'greedy', transform: v => v.trim() });
    const bad = result.errors.find(e => e.code !== 'UndetectableDelimiter');
    if (bad) throw new Error(`Malformed CSV near data row ${(bad.row ?? 0) + 1}: ${bad.message}`);
    rows = result.data;
  }
  if (!rows.length) throw new Error('No responses found below the header row.');
  return rows;
}
