# Survey Data Analyzer
Browser-only prototype: upload or paste survey data and explore it. Data stays on your machine.

## Run
Needs Node.js LTS. `npm install`, then `npm run dev`. Also `npm test` and `npm run build`.

## Data format
CSV with a header row, or a JSON array of objects. Separate multi-select answers with `;`.

## Architecture
- `src/utils`: pure parsing, statistics and export functions
- `src/services`: insight provider (rule-based; swap in an LLM through your own server)
- `src/components`: question cards and cross-tab
- `src/data`: generated 100-response sample

## Limits
No Excel import, significance tests or data cleaning. Text analysis is keyword counts.
Hiding groups under 5 reduces exposure but is not full anonymization.
`.env.example` is a placeholder; nothing reads it yet.
