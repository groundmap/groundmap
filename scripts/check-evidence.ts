// Fetches every official doc page the graph links to and checks that
// (1) each linked #anchor exists on the page and (2) each evidence quote appears on the page.
// Usage: npm run check:evidence
import { normalizeText, type RawNode } from '../src/lib/graph.ts';
import { loadData } from './build-graph.ts';

const raw: RawNode[] = loadData();
const anchors = new Map<string, Set<string>>(); // page url -> anchors used
const quotes: { page: string; quote: string; where: string }[] = [];
const use = (url: string) => {
  const u = new URL(url);
  const anchor = decodeURIComponent(u.hash.slice(1));
  u.hash = '';
  const page = u.toString();
  if (!anchors.has(page)) anchors.set(page, new Set());
  if (anchor) anchors.get(page)!.add(anchor);
  return page;
};
for (const n of raw) {
  if (n.doc) use(n.doc);
  for (const e of n.edges ?? []) {
    if (e.evidence) quotes.push({ page: use(e.evidence.url), quote: e.evidence.quote, where: `${n.id} -${e.type}-> ${e.target}` });
  }
}

const problems: string[] = [];
for (const [page, ids] of anchors) {
  const res = await fetch(page, { headers: { 'user-agent': 'groundmap-evidence-check (+https://github.com/groundmap/groundmap)' } });
  if (!res.ok) { problems.push(`${page}: HTTP ${res.status}`); continue; }
  const html = await res.text();
  for (const id of ids) if (!html.includes(`id="${id}"`) && !html.includes(`name="${id}"`)) problems.push(`${page}#${id}: anchor not found`);
  const text = normalizeText(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' '));
  for (const q of quotes.filter(q => q.page === page)) {
    if (!text.includes(normalizeText(q.quote))) problems.push(`${q.where}: quote not found on ${page}\n      "${q.quote}"`);
  }
  console.log(`checked ${page} (${ids.size} anchors)`);
}

if (problems.length) {
  console.error(`\n✗ ${problems.length} evidence problem(s):\n` + problems.map(p => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(`\n✓ ${quotes.length} quotes and every anchor found on ${anchors.size} official pages`);
