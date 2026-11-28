// Ingests the official doc section behind every concept whose source allows full reading.
// Reads sources/*.yaml for the reader mode and attribution, fetches each page once,
// and writes sanitized, attributed sections to public/content/<concept id>.json.
// Usage: npm run ingest
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';
import { extractSection, sanitizeSection, wordCount } from '../src/lib/ingest.ts';
import { loadData } from './build-graph.ts';

interface Source {
  id: string;
  name: string;
  reader?: { mode: 'full' | 'excerpt'; attribution: { host: string; license: string; holder: string }[] };
}

const sources: Source[] = readdirSync('sources').filter(f => f.endsWith('.yaml')).map(f => parse(readFileSync(join('sources', f), 'utf8')));
const raw = loadData();
const conceptByDocUrl = new Map(raw.filter(n => n.type === 'concept' && n.doc).map(n => [n.doc!, n.id]));
const techOf = (id: string) => raw.find(n => n.id === id)?.edges?.find(e => e.type === 'part_of' && e.target.startsWith('tech/'))?.target;

const pages = new Map<string, { html: string; title: string }>();
async function page(url: string) {
  if (pages.has(url)) return pages.get(url)!;
  const res = await fetch(url, { headers: { 'user-agent': 'groundmap-ingest (+https://github.com/groundmap/groundmap)' } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const html = await res.text();
  const title = (/<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? url).replace(/\s+/g, ' ').replace(/ - The Go Programming Language$/, '').replace(/ - Go Packages$/, '').trim();
  const entry = { html, title };
  pages.set(url, entry);
  return entry;
}

const today = new Date().toISOString().slice(0, 10);
let written = 0;
const problems: string[] = [];
for (const source of sources) {
  if (source.reader?.mode !== 'full') continue;
  const concepts = raw.filter(n => n.type === 'concept' && n.doc && techOf(n.id) === `tech/${source.id}`);
  for (const c of concepts) {
    const url = new URL(c.doc!);
    const anchor = decodeURIComponent(url.hash.slice(1));
    url.hash = '';
    const attribution = source.reader.attribution.find(a => a.host === url.host);
    if (!attribution) { problems.push(`${c.id}: no attribution for ${url.host} in sources/${source.id}.yaml`); continue; }
    const p = await page(url.toString());
    const fragment = anchor ? extractSection(p.html, anchor) : null;
    if (!fragment) { problems.push(`${c.id}: section #${anchor} not found on ${url}`); continue; }
    const html = sanitizeSection(fragment, url.toString(), conceptByDocUrl);
    const out = join('public', 'content', `${c.id}.json`);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify({
      id: c.id, url: c.doc, page: p.title, license: attribution.license, holder: attribution.holder,
      syncedAt: today, words: wordCount(html), html,
    }));
    written++;
  }
}
console.log(`✓ ${written} sections written to public/content from ${pages.size} official pages`);
if (problems.length) { console.error(`✗ ${problems.length} problem(s):\n` + problems.map(p => `  - ${p}`).join('\n')); process.exit(1); }
