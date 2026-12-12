import { describe, expect, it } from 'vitest';
import { parseData } from './parse';
import { applyFilters, breakdown, detectType } from './stats';

const rows = parseData('role,score,tools\nDev,5,a;b\nPM,3,a\nDev,,b');

describe('survey engine', () => {
  it('detects types', () => {
    expect(detectType(rows, 'score')).toBe('likert');
    expect(detectType(rows, 'tools')).toBe('multi');
  });
  it('filters and counts', () => {
    expect(applyFilters(rows, { role: 'Dev' })).toHaveLength(2);
    expect(breakdown(rows, 'tools', 'multi')[0]).toEqual({ name: 'a', count: 2, percent: 67 });
  });
  it('rejects bad input', () => {
    expect(() => parseData('')).toThrow('empty');
    expect(() => parseData('a,b\n"x,1')).toThrow('Malformed');
  });
});
