import type { Row } from '../utils/parse';

const pick = <T,>(list: T[], n: number) => list[n % list.length];
const comments = ['Support was quick and helpful', 'Pricing feels too expensive', 'The dashboard is easy to use',
  'Reports load slowly', 'Would love better export options', 'Onboarding was confusing', ''];

/** 100 deterministic responses from a fictional product survey. */
export const sample: Row[] = Array.from({ length: 100 }, (_, i) => ({
  Role: pick(['Engineer', 'Manager', 'Designer', 'Analyst'], i * 7 + (i >> 3)),
  Region: pick(['North', 'South', 'East', 'West'], i * 3 + (i >> 2)),
  Satisfaction: i % 23 === 0 ? '' : String(1 + ((i * 7 + (i >> 2)) % 5)),
  'Ease of use': String(3 + ((i * 5) % 3) - (i % 9 === 0 ? 2 : 0)),
  'Features used': pick(['Charts;Export', 'Charts', 'Filters;Charts', 'Export', 'Filters;Export;Charts'], i * 3 + (i >> 4)),
  'Hours per week': String(1 + ((i * 13) % 20)),
  Comment: pick(comments, i * 3 + (i >> 1)),
}));
