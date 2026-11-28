// Loads data/**/*.yaml, validates the graph, and writes the published graph with its closure table.
// Usage: npm run graph   (validate, then write src/generated/graph.json)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { build, validate, type RawNode } from '../src/lib/graph.ts';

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
  mkdirSync('src/generated', { recursive: true });
  // A concept is readable in Groundmap's reader when its official section was ingested (npm run ingest).
  for (const n of g.nodes) if (existsSync(join('public', 'content', `${n.id}.json`))) (n as typeof n & { readable?: boolean }).readable = true;
  writeFileSync('src/generated/graph.json', JSON.stringify(g));
  // The docs directory: every official doc set, validated, with nothing claimed beyond name, category and URL.
  const catalog = parse(readFileSync('catalog/docs.yaml', 'utf8')) as { id: string; name: string; category: string; url: string }[];
  const seen = new Set<string>();
  const bad = catalog.flatMap(d => {
    const errs: string[] = [];
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.id ?? '')) errs.push(`catalog "${d.id}": id must be a lowercase slug`);
    if (seen.has(d.id)) errs.push(`catalog "${d.id}": duplicate id`);
    seen.add(d.id);
    if (!d.name || !d.category) errs.push(`catalog "${d.id}": name and category are required`);
    try { if (new URL(d.url).protocol !== 'https:') errs.push(`catalog "${d.id}": url must be https`); } catch { errs.push(`catalog "${d.id}": url is not a URL`); }
    return errs;
  });
  if (bad.length) { console.error(bad.join(String.fromCharCode(10))); process.exit(1); }
  writeFileSync('src/generated/catalog.json', JSON.stringify(catalog));
  console.log(`✓ ${catalog.length} doc sets in the directory`);
}
