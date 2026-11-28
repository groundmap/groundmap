import '@fontsource-variable/familjen-grotesk';
import '@fontsource-variable/ibm-plex-sans';
import '@fontsource-variable/ibm-plex-sans/wght-italic.css';
import '@fontsource-variable/jetbrains-mono';
import data from './generated/graph.json';
import { directRequires, path, type Edge, type EdgeType, type Graph, type GraphNode, type PathStep } from './graph.ts';
import { layered, NODE_H, NODE_W } from './layout.ts';

const g = data as unknown as Graph;
const REPO = 'https://github.com/groundmap/groundmap';
const KNOWN_KEY = 'groundmap:known';
const SVG_NS = 'http://www.w3.org/2000/svg';
const SUGGESTIONS = ['go/channels', 'go/database-sql', 'go/http-server', 'go/generics', 'go/errors'];

const byId = new Map(g.nodes.map(n => [n.id, n]));
const concepts = g.nodes.filter(n => n.type === 'concept');
const edgesFrom = (id: string, type: EdgeType) => g.edges.filter(e => e.from === id && e.type === type);
const edgesTo = (id: string, type: EdgeType) => g.edges.filter(e => e.to === id && e.type === type);
const name = (id: string) => byId.get(id)?.name ?? id;
const techOf = (id: string) => edgesFrom(id, 'part_of').map(e => byId.get(e.to)).find(n => n?.type === 'technology');

const el = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const ui = {
  search: el<HTMLInputElement>('search'), results: el('results'), landing: el('landing'), canvas: el('canvas'),
  svg: el<SVGSVGElement>('graph'), status: el('status'), steps: el('steps'), trail: el('trail'),
  panel: el('panel'), suggest: el('suggest'), fit: el('fit'), meter: el('meter'), coverage: el('coverage'),
};
const ICON_EXTERNAL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3 5 11"/></svg>';
const ICON_LINE = '<svg viewBox="0 0 14 6" aria-hidden="true"><path d="M0 3h14"/></svg>';

// ---------- State ----------
let known = loadKnown();
let target: string | null = null;
let selected: string | null = null;
let trail: string[] = [];
let steps: PathStep[] = [];
let placed = new Map<string, { x: number; y: number }>();
let content = { w: 0, h: 0 };
let view = { x: 0, y: 0, w: 1, h: 1 };
let lastIdsKey = '';

function loadKnown(): Set<string> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KNOWN_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch { return new Set(); }
}
function saveKnown() {
  try { localStorage.setItem(KNOWN_KEY, JSON.stringify([...known])); } catch { /* private mode: progress lasts for this visit only */ }
}
/** Known concepts plus everything they imply. */
function knownClosure(): Set<string> {
  const all = new Set<string>();
  for (const k of known) { if (!g.ancestors[k]) continue; all.add(k); g.ancestors[k].forEach(a => all.add(a)); }
  return all;
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const versionLabel = (n: GraphNode) => {
  const tech = techOf(n.id)?.name ?? '';
  const m = n.versions?.match(/^>=\s*([\d.]+)$/);
  return m ? `${tech} ${m[1]}+` : tech;
};
const shortUrl = (u: string) => { const x = new URL(u); return x.host + x.pathname.replace(/\/$/, '') + x.hash; };

// ---------- Routing ----------
function route() {
  const id = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (id && byId.get(id)?.type === 'concept') openTarget(id);
  else showLanding();
}
const go = (id: string) => { location.hash = `#/${id}`; };

function showLanding() {
  target = selected = null;
  ui.landing.hidden = false;
  ui.canvas.hidden = true;
  ui.panel.hidden = true;
  document.title = 'Groundmap: know the ground before you build on it';
}

function openTarget(id: string) {
  target = id;
  selected = id;
  const at = trail.indexOf(id);
  trail = at >= 0 ? trail.slice(0, at + 1) : [...trail, id].slice(-6);
  ui.landing.hidden = true;
  ui.canvas.hidden = false;
  document.title = `${name(id)}: what to learn first · Groundmap`;
  render();
}

// ---------- Path view ----------
function render() {
  if (!target) return;
  steps = path(g, target, known);
  const ids = steps.map(s => s.id);
  const idsKey = target + '|' + ids.join(',');
  const layoutChanged = idsKey !== lastIdsKey;
  if (layoutChanged) {
    const lay = layered(ids, id => directRequires(g, id));
    placed = lay.placed;
    content = { w: lay.width, h: lay.height };
    drawEdges(ids);
  }
  drawNodes();
  drawStatus();
  drawTrail();
  drawPanel();
  if (layoutChanged) { lastIdsKey = idsKey; fit(); }
}

/** The first missing step whose prerequisites are all known: where the learner should start. */
const startStep = () => steps.find(s => s.ready && s.state === 'missing');

function layer(cls: string): SVGGElement {
  let gEl = ui.svg.querySelector<SVGGElement>(`g.${cls}`);
  if (!gEl) { gEl = document.createElementNS(SVG_NS, 'g'); gEl.classList.add(cls); ui.svg.append(gEl); }
  return gEl;
}

function drawEdges(ids: string[]) {
  const edges = layer('edges');
  const inSet = new Set(ids);
  const parts: string[] = [];
  for (const id of ids) {
    for (const e of edgesFrom(id, 'requires')) {
      const a = placed.get(e.to), b = placed.get(id);
      if (!inSet.has(e.to) || !a || !b) continue;
      const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2, dx = (x2 - x1) / 2;
      const cls = `${e.status}${id === target ? ' into-target' : ''}`;
      parts.push(`<path class="${cls}" d="M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}"/>`);
    }
  }
  edges.innerHTML = parts.join('');
}

// All three state glyphs are drawn once; CSS shows the one matching the node's state, so changes animate.
const GLYPHS = `<g transform="translate(22 ${NODE_H / 2})">
  <g class="g g-known"><circle class="glyph-known" r="7"/><path d="M-3 0.2 l2 2.2 l4.2 -4.6"/></g>
  <circle class="g g-missing glyph-missing" r="6"/>
  <g class="g g-target"><circle class="glyph-target" r="7"/><circle class="glyph-target-dot" r="3"/></g>
</g>`;

function drawNodes() {
  const nodes = layer('nodes');
  const live = new Set(steps.map(s => s.id));
  for (const old of nodes.querySelectorAll<SVGGElement>('g.node')) {
    if (live.has(old.dataset.id!) || old.dataset.leaving) continue;
    old.dataset.leaving = '1'; // fades out via CSS, then goes
    setTimeout(() => old.remove(), 260);
  }
  const startId = startStep()?.id; // only the step the status line names gets the tag
  for (const s of steps) {
    let n = nodes.querySelector<SVGGElement>(`g.node[data-id="${CSS.escape(s.id)}"]:not([data-leaving])`);
    if (!n) { // new nodes fade in through @starting-style in the CSS
      n = document.createElementNS(SVG_NS, 'g');
      n.dataset.id = s.id;
      const label = name(s.id);
      const shown = label.length > 26 ? label.slice(0, 25) + '…' : label;
      n.innerHTML = `<title>${esc(label)}</title>
        <rect class="ring" x="-5" y="-5" width="${NODE_W + 10}" height="${NODE_H + 10}" rx="11"/>
        <rect class="box" width="${NODE_W}" height="${NODE_H}" rx="7"/>
        ${GLYPHS}
        <text class="label" x="40" y="${NODE_H / 2}">${esc(shown)}</text>
        <text class="tag" x="2" y="-10">Start here</text>`;
      nodes.append(n);
    }
    n.setAttribute('class', `node ${s.state}${s.id === startId ? ' start' : ''}${s.id === selected ? ' selected' : ''}`);
    const p = placed.get(s.id)!;
    n.style.transform = `translate(${p.x}px, ${p.y}px)`;
  }
  // Screen-reader version of the same path, in learning order.
  ui.steps.innerHTML = steps.map(s => `<li><button type="button" data-id="${esc(s.id)}">${esc(name(s.id))}: ${s.state}${s.ready && s.state === 'missing' ? ', start here' : ''}</button></li>`).join('');
}

function drawStatus() {
  const t = name(target!);
  const before = steps.filter(s => s.state !== 'target');
  const knownCount = before.filter(s => s.state === 'known').length;
  const start = startStep();
  let html: string;
  if (!before.length) html = `<b>${esc(t)}</b> is a starting point. Nothing to learn first.`;
  else if (!start) html = `You have everything you need for <b>${esc(t)}</b>. Open its doc.`;
  else html = `To understand <b>${esc(t)}</b>: ${knownCount} of ${before.length} known. Start with <span class="start">${esc(name(start.id))}</span>.`;
  ui.status.innerHTML = html;
  // One segment per prerequisite, filled as it becomes known (the status line carries the same count for screen readers).
  ui.meter.innerHTML = before.map((_, i) => `<span${i < knownCount ? ' class="on"' : ''}></span>`).join('');
}

function drawTrail() {
  ui.trail.innerHTML = trail.map((id, i) =>
    `${i ? '<span class="sep" aria-hidden="true">/</span>' : ''}<a href="#/${esc(id)}"${id === target ? ' aria-current="page"' : ''}>${esc(name(id))}</a>`,
  ).join('');
}

// ---------- Doc panel ----------
function drawPanel() {
  const id = selected;
  const n = id ? byId.get(id) : undefined;
  if (!n) { ui.panel.hidden = true; return; }
  ui.panel.hidden = false;
  const all = knownClosure();
  const isKnown = known.has(n.id);
  const impliedBy = !isKnown && all.has(n.id) ? [...known].find(k => g.ancestors[k]?.includes(n.id)) : undefined;
  const prereqs = edgesFrom(n.id, 'requires');
  const unlocks = edgesTo(n.id, 'requires');
  const skills = edgesFrom(n.id, 'implements').map(e => e.to);
  const related = (['similar', 'equivalent', 'replaces'] as const).flatMap(t => [
    ...edgesFrom(n.id, t).map(e => ({ e, other: e.to })),
    ...edgesTo(n.id, t).map(e => ({ e, other: e.from })),
  ]);
  const stateOf = (x: string) => (all.has(x) ? 'known' : 'missing');

  const evidence = (e: Edge) => e.evidence ? `<details><summary><span class="badge ${e.status}">${ICON_LINE}${e.status === 'verified' ? 'Verified' : 'AI draft'}</span><span>Why?</span></summary>
      <blockquote>“${esc(e.evidence.quote)}”<footer><a href="${esc(e.evidence.url)}" target="_blank" rel="noopener">${esc(shortUrl(e.evidence.url))}</a></footer></blockquote></details>` : '';
  const item = (other: string, e: Edge, note: string) => `<li><button type="button" data-select="${esc(other)}">
      <span class="glyph ${stateOf(other)}" aria-hidden="true"></span><span class="n">${esc(name(other))}</span><span class="s">${note}</span></button>${evidence(e)}</li>`;

  const knowButton = impliedBy
    ? `<button class="key know" type="button" aria-pressed="true" disabled><span class="glyph known" aria-hidden="true"></span>Known, because you know ${esc(name(impliedBy))}</button>`
    : `<button class="key know" type="button" data-know="${esc(n.id)}" aria-pressed="${isKnown}"><span class="glyph ${isKnown ? 'known' : 'missing'}" aria-hidden="true"></span>${isKnown ? 'You know this' : 'I know this'}<kbd>K</kbd></button>`;

  ui.panel.innerHTML = `
    <p class="meta"><span>${esc(versionLabel(n))}</span>${n.id === target ? '<span class="is-target"><span class="glyph target" aria-hidden="true"></span>Target</span>' : ''}</p>
    <h2>${esc(n.name)}</h2>
    <p class="summary">${esc(n.summary)}</p>
    <div class="actions">
      ${n.doc ? `<a class="key key--primary doc" href="${esc(n.doc)}" target="_blank" rel="noopener"><span>Open official doc</span>${ICON_EXTERNAL}</a>
        <span class="doc-url">${esc(shortUrl(n.doc))}</span>` : ''}
      ${knowButton}
      ${n.id !== target ? `<a class="path-link" href="#/${esc(n.id)}">Show the path to ${esc(n.name)}</a>` : ''}
    </div>
    <h3>Before this</h3>
    ${prereqs.length ? `<ul class="rel">${prereqs.map(e => item(e.to, e, stateOf(e.to) === 'known' ? 'Known' : 'Missing')).join('')}</ul>`
      : '<p class="empty-note">Nothing in the map yet. This is a starting point.</p>'}
    ${unlocks.length ? `<h3>Leads to</h3><ul class="rel">${unlocks.map(e => item(e.from, e, '')).join('')}</ul>` : ''}
    ${skills.length ? `<h3>Universal skill</h3>${skills.map(s => {
      const goals = edgesFrom(s, 'part_of').map(e => name(e.to));
      return `<p class="skill">${esc(name(s))}<small>${goals.length ? `Part of ${esc(goals.join(', '))}. ` : ''}The same idea exists in every language.</small></p>`;
    }).join('')}` : ''}
    ${related.length ? `<h3>Related</h3><ul class="rel">${related.map(({ e, other }) => item(other, e, e.type)).join('')}</ul>` : ''}
    <a class="report" href="${REPO}/issues/new?template=wrong-prerequisite.yml&concept=${encodeURIComponent(n.id)}" target="_blank" rel="noopener">Is a prerequisite wrong or missing? Report it</a>`;
  if (ui.panel.dataset.id !== n.id) { ui.panel.scrollTop = 0; ui.panel.dataset.id = n.id; }
}

function select(id: string) {
  if (!placed.has(id) && byId.get(id)?.type !== 'concept') return;
  selected = id;
  drawNodes();
  drawPanel();
}

function toggleKnown(id: string | null) {
  if (!id || byId.get(id)?.type !== 'concept') return;
  if (known.has(id)) known.delete(id);
  else if (!knownClosure().has(id)) known.add(id);
  else return; // already known through something the learner marked
  saveKnown();
  render();
}

// ---------- Viewport: fit, pan, zoom ----------
function applyView() { ui.svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }
/** Default view keeps labels readable (pan for the rest); `all` shows the whole path at any zoom. */
function fit(all = false) {
  const r = ui.svg.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const pad = 90;
  const fitScale = Math.min(r.width / (content.w + pad * 2), (r.height - 60) / (content.h + pad * 2));
  const scale = Math.min(all ? fitScale : Math.max(fitScale, 0.9), 1.2);
  view = { w: r.width / scale, h: r.height / scale, x: 0, y: 0 };
  // If the path is wider than the screen, keep the step to start with in view (the panel already shows the target).
  const startX = placed.get(startStep()?.id ?? target ?? '')?.x ?? content.w;
  view.x = content.w + pad * 2 <= view.w ? (content.w - view.w) / 2 : Math.max(-pad, Math.min(startX - pad, content.w + pad - view.w));
  view.y = (content.h - view.h) / 2 - 20 / scale;
  applyView();
}
let drag: { x: number; y: number; moved: boolean } | null = null;
let suppressClick = false;
ui.svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; });
window.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  if (!drag.moved) { drag.moved = true; ui.svg.classList.add('panning'); }
  const k = view.w / ui.svg.getBoundingClientRect().width;
  view.x -= dx * k; view.y -= dy * k;
  drag.x = e.clientX; drag.y = e.clientY;
  applyView();
});
window.addEventListener('pointerup', () => {
  suppressClick = !!drag?.moved;
  drag = null;
  ui.svg.classList.remove('panning');
});
ui.svg.addEventListener('wheel', e => {
  e.preventDefault();
  const r = ui.svg.getBoundingClientRect();
  const f = Math.exp(e.deltaY * 0.0015);
  const w = Math.min(Math.max(view.w * f, 300), 8000);
  const ratio = w / view.w;
  const px = view.x + ((e.clientX - r.left) / r.width) * view.w;
  const py = view.y + ((e.clientY - r.top) / r.height) * view.h;
  view = { x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio, w, h: view.h * ratio };
  applyView();
}, { passive: false });
ui.fit.addEventListener('click', () => fit(true));
window.addEventListener('resize', () => { if (target) fit(); });

ui.svg.addEventListener('click', e => {
  if (suppressClick) { suppressClick = false; return; }
  const id = (e.target as Element).closest<SVGGElement>('g.node')?.dataset.id;
  if (id) select(id);
});
ui.svg.addEventListener('dblclick', e => {
  const id = (e.target as Element).closest<SVGGElement>('g.node')?.dataset.id;
  if (id && id !== target) go(id);
});
for (const host of [ui.panel, ui.steps]) {
  host.addEventListener('click', e => {
    const t = e.target as Element;
    const sel = t.closest<HTMLElement>('[data-select], [data-id]');
    if (sel && !t.closest('details')) select(sel.dataset.select ?? sel.dataset.id!);
    const k = t.closest<HTMLElement>('[data-know]');
    if (k) toggleKnown(k.dataset.know!);
  });
}

// ---------- Search ----------
let matches: GraphNode[] = [];
let active = 0;
function rank(q: string): GraphNode[] {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const score = (n: GraphNode) => {
    const nm = n.name.toLowerCase();
    const al = (n.aliases ?? []).map(a => a.toLowerCase());
    if (nm === q || al.includes(q)) return 100;
    if (nm.startsWith(q)) return 80;
    if (nm.split(/[\s./]+/).some(w => w.startsWith(q))) return 65;
    if (al.some(a => a.startsWith(q))) return 55;
    if (nm.includes(q) || n.id.includes(q)) return 40;
    if (al.some(a => a.includes(q))) return 30;
    let i = 0; for (const c of nm) if (c === q[i]) i++; // typo-tolerant-ish: letters in order
    return i === q.length ? 10 : 0;
  };
  return concepts.map(n => ({ n, s: score(n) })).filter(x => x.s > 0)
    .sort((a, b) => b.s - a.s || a.n.name.localeCompare(b.n.name)).slice(0, 8).map(x => x.n);
}
function drawResults() {
  const open = ui.search.value.trim().length > 0;
  ui.results.hidden = !open;
  ui.search.setAttribute('aria-expanded', String(open));
  ui.results.innerHTML = matches.length
    ? matches.map((n, i) => `<li role="option" id="opt-${i}" data-id="${esc(n.id)}" aria-selected="${i === active}">
        <span class="r-name">${esc(n.name)}</span><span class="r-id">${esc(n.id)}</span><span class="r-sum">${esc(n.summary)}</span></li>`).join('')
    : '<li class="empty" role="option" aria-disabled="true">No concept yet. The map grows one verified edge at a time.</li>';
  if (matches.length) ui.search.setAttribute('aria-activedescendant', `opt-${active}`);
  else ui.search.removeAttribute('aria-activedescendant');
}
function choose(id: string | undefined) {
  if (!id) return;
  ui.search.value = '';
  matches = [];
  drawResults();
  ui.search.blur();
  if (location.hash === `#/${id}`) openTarget(id); else go(id);
}
ui.search.addEventListener('input', () => { matches = rank(ui.search.value); active = 0; drawResults(); });
ui.search.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!matches.length) return;
    active = (active + (e.key === 'ArrowDown' ? 1 : matches.length - 1)) % matches.length;
    drawResults();
  } else if (e.key === 'Enter') { e.preventDefault(); choose(matches[active]?.id); }
  else if (e.key === 'Escape') { ui.search.value = ''; matches = []; drawResults(); ui.search.blur(); }
});
ui.search.addEventListener('blur', () => setTimeout(() => { ui.results.hidden = true; ui.search.setAttribute('aria-expanded', 'false'); }, 120));
ui.search.addEventListener('focus', () => { if (ui.search.value) drawResults(); });
ui.results.addEventListener('mousedown', e => {
  e.preventDefault(); // keep focus in the input until the choice is made
  choose((e.target as Element).closest<HTMLElement>('li[data-id]')?.dataset.id);
});

// ---------- Keyboard ----------
const DIRS: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
function move([dx, dy]: [number, number]) {
  const from = selected && placed.get(selected);
  if (!from) return;
  let best: string | null = null, bestScore = Infinity;
  for (const [id, p] of placed) {
    const ax = p.x - from.x, ay = p.y - from.y;
    const along = ax * dx + ay * dy, across = Math.abs(ax * dy - ay * dx);
    if (along <= 0) continue;
    const s = along + across * 2;
    if (s < bestScore) { bestScore = s; best = id; }
  }
  if (best) select(best);
}
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const typing = (e.target as Element).closest('input, textarea, [contenteditable]');
  if (e.key === '/' && !typing) { e.preventDefault(); ui.search.focus(); return; }
  if (typing || !target) return;
  if (DIRS[e.key]) { e.preventDefault(); move(DIRS[e.key]); }
  else if (e.key === 'Enter' && selected && selected !== target && !(e.target as Element).closest('a, button, summary')) go(selected);
  else if (e.key === 'k' || e.key === 'K') toggleKnown(selected);
  else if ((e.key === 'o' || e.key === 'O') && selected) { const d = byId.get(selected)?.doc; if (d) window.open(d, '_blank', 'noopener'); }
});

// ---------- Start ----------
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
ui.suggest.innerHTML = SUGGESTIONS.filter(id => byId.has(id)).map(id => `<li><a href="#/${esc(id)}">
  <span class="s-name">${esc(name(id))}</span><span class="s-sum">${esc(byId.get(id)!.summary)}</span>
  <span class="s-steps">${plural(g.ancestors[id]?.length ?? 0, 'step')} first</span></a></li>`).join('');
const verifiedCount = g.edges.filter(e => e.type === 'requires' && e.status === 'verified').length;
ui.coverage.textContent = `${plural(concepts.length, 'concept')} so far. ` + (verifiedCount
  ? `${plural(verifiedCount, 'prerequisite')} verified by a reviewer; dashed links are AI drafts.`
  : 'Every link is an AI draft until a reviewer checks it.');
window.addEventListener('hashchange', route);
route();
