// Loads data/**/*.yaml, validates the graph, and writes the published graph with its closure table.
// Usage: npm run graph            (validate + write src/generated/graph.json)
//        npm run graph -- --check (validate only)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { build, validate, type RawNode } from '../src/graph.ts';

export function loadData(dir = 'data'): RawNode[] {
  const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.yaml')).sort();
  return files.flatMap(f => {
    const doc = parse(readFileSync(join(dir, f), 'utf8'));
    if (!Array.isArray(doc)) throw new Error(`${f}: expected a YAML list of nodes`);
    return doc as RawNode[];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const raw = loadData();
  const errors = validate(raw);
  if (errors.length) {
    console.error(`✗ ${errors.length} problem(s) in data/:\n` + errors.map(e => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  const g = build(raw);
  const verified = g.edges.filter(e => e.status === 'verified').length;
  console.log(`✓ ${g.nodes.length} nodes, ${g.edges.length} edges (${verified} verified), no cycles`);
  if (!process.argv.includes('--check')) {
    mkdirSync('src/generated', { recursive: true });
    writeFileSync('src/generated/graph.json', JSON.stringify(g));
  }
}
