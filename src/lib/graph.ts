// Core graph model and logic. Pure functions, shared by the build script, the tests and the browser.

export const NODE_TYPES = ['goal', 'skill', 'technology', 'concept'] as const;
export const EDGE_TYPES = ['requires', 'part_of', 'implements', 'equivalent', 'similar', 'replaces'] as const;
export type NodeType = (typeof NODE_TYPES)[number];
export type EdgeType = (typeof EDGE_TYPES)[number];
export type EdgeStatus = 'draft' | 'verified';
export type EdgeSource = 'human' | 'llm' | 'structure';

export interface Evidence { url: string; quote: string }

/** An edge as written in data files: it lives on its `from` node. */
export interface RawEdge {
  type: EdgeType;
  target: string;
  status?: EdgeStatus;
  source?: EdgeSource;
  evidence?: Evidence;
  /** One sentence: how the prerequisite is used in the concept that needs it. */
  why?: string;
  /** GitHub handle of the person who verified this edge. */
  reviewer?: string;
}

export interface RawNode {
  id: string;
  type: NodeType;
  name: string;
  summary: string;
  doc?: string;
  versions?: string;
  aliases?: string[];
  edges?: RawEdge[];
}

export interface Edge {
  from: string;
  to: string;
  type: EdgeType;
  status: EdgeStatus;
  source: EdgeSource;
  evidence?: Evidence;
  /** One sentence: how the prerequisite is used in the concept that needs it. */
  why?: string;
  /** GitHub handle of the person who verified this edge. */
  reviewer?: string;
}

export type GraphNode = Omit<RawNode, 'edges'>;

export interface Graph {
  nodes: GraphNode[];
  edges: Edge[];
  /** id -> every transitive `requires` ancestor (the closure table). */
  ancestors: Record<string, string[]>;
  /** id -> position in a topological order of `requires` (prerequisites first). */
  order: Record<string, number>;
}

const ID_RE = /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/;

/** Validates raw nodes. Returns a list of human-readable errors; empty means valid. */
export function validate(raw: RawNode[]): string[] {
  const errors: string[] = [];
  const byId = new Map<string, RawNode>();
  for (const n of raw) {
    const at = `node "${n?.id ?? '?'}"`;
    if (typeof n?.id !== 'string' || !ID_RE.test(n.id)) errors.push(`${at}: id must be lowercase kebab-case, optionally namespaced with "/"`);
    if (byId.has(n.id)) errors.push(`${at}: duplicate id`);
    byId.set(n.id, n);
    if (!NODE_TYPES.includes(n.type)) errors.push(`${at}: type must be one of ${NODE_TYPES.join(', ')}`);
    if (!n.name?.trim()) errors.push(`${at}: name is required`);
    if (!n.summary?.trim()) errors.push(`${at}: summary is required`);
    else if (n.summary.length > 200) errors.push(`${at}: summary must be 200 characters or fewer (link to the doc instead of copying it)`);
    if (n.type === 'concept' && !n.doc) errors.push(`${at}: concepts must link their official doc section`);
    if (n.doc && !isHttps(n.doc)) errors.push(`${at}: doc must be an https URL`);
  }
  for (const n of raw) {
    for (const e of n.edges ?? []) {
      const at = `edge ${n.id} -${e.type}-> ${e.target}`;
      if (!EDGE_TYPES.includes(e.type)) { errors.push(`${at}: unknown edge type`); continue; }
      const t = byId.get(e.target);
      if (!t) { errors.push(`${at}: target does not exist`); continue; }
      if (e.target === n.id) errors.push(`${at}: a node cannot point to itself`);
      if (e.status && e.status !== 'draft' && e.status !== 'verified') errors.push(`${at}: status must be draft or verified`);
      if (e.source && !['human', 'llm', 'structure'].includes(e.source)) errors.push(`${at}: source must be human, llm or structure`);
      if (e.type === 'requires') {
        if (n.type !== 'concept' || t.type !== 'concept') errors.push(`${at}: requires edges join concepts (use part_of or implements for goals and skills)`);
        if (!e.evidence?.url || !e.evidence?.quote) errors.push(`${at}: requires edges need evidence (url and quote)`);
      }
      if (e.why !== undefined && (typeof e.why !== 'string' || e.why.length < 10 || e.why.length > 200)) errors.push(`${at}: why must be one sentence of 10-200 characters`);
      if (e.reviewer !== undefined && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(e.reviewer)) errors.push(`${at}: reviewer must be a GitHub handle`);
      if (e.reviewer !== undefined && e.status !== 'verified') errors.push(`${at}: only a verified edge names its reviewer`);
      if (e.why !== undefined && e.type !== 'requires') errors.push(`${at}: why belongs on requires edges`);
      if (e.evidence) {
        if (!isHttps(e.evidence.url)) errors.push(`${at}: evidence url must be https`);
        const len = e.evidence.quote?.length ?? 0;
        if (len < 10 || len > 300) errors.push(`${at}: evidence quote must be 10-300 characters (a short excerpt, never a copy)`);
      }
      if (e.type === 'implements' && t.type !== 'skill') errors.push(`${at}: implements must point to a universal skill`);
    }
  }
  const cycle = findCycle(raw.map(n => n.id), id => requiresOf(byId.get(id)));
  if (cycle) errors.push(`requires edges form a cycle: ${cycle.join(' -> ')}`);
  return errors;
}

/** Turns validated raw nodes into the published graph, with the closure table precomputed. */
export function build(raw: RawNode[]): Graph {
  const edges: Edge[] = raw.flatMap(n => (n.edges ?? []).map(e => ({
    from: n.id, to: e.target, type: e.type,
    status: e.status ?? 'draft', source: e.source ?? 'llm',
    ...(e.evidence ? { evidence: e.evidence } : {}),
    ...(e.why ? { why: e.why } : {}),
    ...(e.reviewer ? { reviewer: e.reviewer } : {}),
  })));
  const prereqs = new Map(raw.map(n => [n.id, requiresOf(n)]));
  const ancestors: Record<string, string[]> = {};
  const visit = (id: string): string[] => {
    if (ancestors[id]) return ancestors[id];
    const all = new Set<string>();
    for (const p of prereqs.get(id) ?? []) { all.add(p); visit(p).forEach(a => all.add(a)); }
    return (ancestors[id] = [...all].sort());
  };
  raw.forEach(n => visit(n.id));
  // Topological order: sorting by ancestor count is safe, since every prerequisite has strictly fewer ancestors.
  const sorted = [...raw].sort((a, b) => ancestors[a.id].length - ancestors[b.id].length || a.id.localeCompare(b.id));
  const order = Object.fromEntries(sorted.map((n, i) => [n.id, i]));
  const nodes = raw.map(({ edges: _e, ...node }) => node);
  return { nodes, edges, ancestors, order };
}

export type NodeState = 'target' | 'known' | 'missing';

export interface PathStep { id: string; state: NodeState; ready: boolean }

/**
 * The learning path for a target: all its prerequisites in learning order.
 * Knowing a concept implies knowing its own prerequisites, so those count as known too.
 * `ready` marks unknown steps whose prerequisites are all known: the place to start.
 */
export function path(g: Graph, target: string, known: Iterable<string>): PathStep[] {
  const knownAll = new Set<string>();
  for (const k of known) { if (!g.ancestors[k]) continue; knownAll.add(k); g.ancestors[k].forEach(a => knownAll.add(a)); }
  const ids = [...(g.ancestors[target] ?? []), target].sort((a, b) => g.order[a] - g.order[b]);
  return ids.map(id => {
    const isKnown = knownAll.has(id);
    const state: NodeState = id === target ? 'target' : isKnown ? 'known' : 'missing';
    const ready = !isKnown && directRequires(g, id).every(p => knownAll.has(p));
    return { id, state, ready };
  });
}

export function directRequires(g: Graph, id: string): string[] {
  return g.edges.filter(e => e.type === 'requires' && e.from === id).map(e => e.to);
}

function requiresOf(n: RawNode | undefined): string[] {
  return (n?.edges ?? []).filter(e => e.type === 'requires').map(e => e.target);
}

/** Depth-first search for a cycle. Returns the cycle as a list of ids, or null. */
function findCycle(ids: string[], next: (id: string) => string[]): string[] | null {
  const state = new Map<string, 1 | 2>(); // 1 = on the stack, 2 = finished
  const stack: string[] = [];
  const dfs = (id: string): string[] | null => {
    state.set(id, 1); stack.push(id);
    for (const n of next(id)) {
      if (state.get(n) === 1) return [...stack.slice(stack.indexOf(n)), n];
      if (!state.has(n)) { const c = dfs(n); if (c) return c; }
    }
    stack.pop(); state.set(id, 2);
    return null;
  };
  for (const id of ids) if (!state.has(id)) { const c = dfs(id); if (c) return c; }
  return null;
}

function isHttps(u: unknown): boolean {
  try { return new URL(String(u)).protocol === 'https:'; } catch { return false; }
}

/** Normalizes page or quote text so a quote can be matched against a fetched doc page. */
export function normalizeText(s: string): string {
  return s
    .replace(/&(?:#34|quot);/g, '"').replace(/&(?:#39|apos|rsquo|lsquo);/g, "'")
    .replace(/&(?:ldquo|rdquo);|[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/&mdash;|—/g, '-').replace(/&ndash;|–/g, '-')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:)\]])/g, '$1').replace(/([(\[]) /g, '$1')
    .trim();
}
