// Typed access to the published graph (built from data/*.yaml by scripts/build-graph.ts).
// Safe on the server and in the browser: plain data, no I/O.
import raw from '@/generated/graph.json';
import type { Edge, EdgeType, Graph, GraphNode } from '@/lib/graph';

export const graph = raw as unknown as Graph;

export const byId = new Map(graph.nodes.map(n => [n.id, n]));
export const concepts = graph.nodes.filter(n => n.type === 'concept');
export const skills = graph.nodes.filter(n => n.type === 'skill');

export const node = (id: string): GraphNode | undefined => byId.get(id);
export const nameOf = (id: string) => byId.get(id)?.name ?? id;
export const edgesFrom = (id: string, type?: EdgeType): Edge[] =>
  graph.edges.filter(e => e.from === id && (!type || e.type === type));
export const edgesTo = (id: string, type?: EdgeType): Edge[] =>
  graph.edges.filter(e => e.to === id && (!type || e.type === type));
export const techOf = (id: string) =>
  edgesFrom(id, 'part_of').map(e => byId.get(e.to)).find(n => n?.type === 'technology');
export const skillsOf = (id: string) => edgesFrom(id, 'implements').map(e => byId.get(e.to)!).filter(Boolean);
export const stepsBefore = (id: string) => graph.ancestors[id]?.length ?? 0;

/** "Go 1.18+" from a node's tech and a ">=1.18" version range. */
export function versionLabel(n: GraphNode): string {
  const tech = techOf(n.id)?.name ?? '';
  const m = n.versions?.match(/^>=\s*([\d.]+)$/);
  return m ? `${tech} ${m[1]}+` : tech;
}

/** URL path of a concept page: "go/channels" -> "/go/channels". */
export const hrefOf = (id: string) => `/${id}`;

export function shortUrl(u: string): string {
  const x = new URL(u);
  return x.host + x.pathname.replace(/\/$/, '') + x.hash;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Real counts for the site, computed from the data, never typed in. */
export const stats = (() => {
  const requires = graph.edges.filter(e => e.type === 'requires');
  const withEvidence = graph.edges.filter(e => e.evidence);
  const pages = new Set(withEvidence.map(e => { const u = new URL(e.evidence!.url); u.hash = ''; return u.toString(); }));
  return {
    concepts: concepts.length,
    skills: skills.length,
    requires: requires.length,
    verified: requires.filter(e => e.status === 'verified').length,
    quotes: withEvidence.length,
    pages: pages.size,
  };
})();

// ---------- Technologies, universal skills and goals: first-class, never hard-coded ----------
export const technologies = graph.nodes.filter(n => n.type === 'technology');
export const goals = graph.nodes.filter(n => n.type === 'goal');

/** "tech/go" -> "go"; concept ids share the slug as their prefix ("go/channels"). */
export const slugOf = (id: string) => id.split('/')[1] ?? id;
export const techHref = (techId: string) => `/${slugOf(techId)}`;
export const skillHref = (skillId: string) => `/skills/${slugOf(skillId)}`;
export const goalHref = (goalId: string) => `/goals/${slugOf(goalId)}`;

export const conceptsOf = (techId: string) => concepts.filter(c => techOf(c.id)?.id === techId);
export const goalsOf = (skillId: string) => edgesFrom(skillId, 'part_of').map(e => e.to).filter(id => byId.get(id)?.type === 'goal');

/** A skill's concepts, per technology, in the order technologies appear in the data. */
export function implementationsOf(skillId: string): { tech: GraphNode; concepts: GraphNode[] }[] {
  const impl = edgesTo(skillId, 'implements').map(e => byId.get(e.from)!).filter(Boolean);
  return technologies
    .map(tech => ({ tech, concepts: impl.filter(c => techOf(c.id)?.id === tech.id) }))
    .filter(g => g.concepts.length);
}

/** "Go", "Go and Python", "Go, Python and Rust". */
export const listOf = (names: string[]) => new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(names);
export const surveyedTechs = () => listOf(technologies.filter(t => conceptsOf(t.id).length).map(t => t.name));

/** True when the concept's official section is available in Groundmap's reader. */
export const readable = (id: string) => !!(byId.get(id) as (GraphNode & { readable?: boolean }) | undefined)?.readable;
export const readHref = (id: string, forTarget?: string) => `/read/${id}${forTarget && forTarget !== id ? `?for=${encodeURIComponent(forTarget)}` : ''}`;

// ---------- The docs directory ----------
import catalogRaw from '@/generated/catalog.json';
export interface DocSet { id: string; name: string; category: string; url: string }
export const catalog = catalogRaw as DocSet[];
export const docCategories = [...new Set(catalog.map(d => d.category))];
/** The mapped technology for a doc set, when one exists (tech/<id>). */
export const techFor = (docId: string) => byId.get(`tech/${docId}`);
