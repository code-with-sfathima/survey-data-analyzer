import Papa from 'papaparse';

export function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}
/** escapeFormulae stops spreadsheet apps from running cell content as formulas. */
export const toCsv = (rows: object[]) => Papa.unparse(rows, { escapeFormulae: true });
