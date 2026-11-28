'use client';
// The whole map: goals, skills and every concept, laid out by what you need to learn first.
// Select anything to see what it connects to; search flies to it.
import { memo, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Background, BackgroundVariant, Controls, Handle, Panel, Position, ReactFlow, ReactFlowProvider, useReactFlow,
  type Edge as FlowEdge, type Node as FlowNode, type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import { Search, X } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { concepts, goalHref, goals, graph, hrefOf, node, readable, readHref, skillHref, skills, techOf, technologies } from '@/lib/data';
import { directRequires } from '@/lib/graph';
import { layered, NODE_H, NODE_W } from '@/lib/layout';
import { closureOf, useKnown } from '@/lib/known';
import { cn } from '@/lib/utils';

type Kind = 'goal' | 'skill' | 'concept';
type MapData = { label: string; kind: Kind; sub?: string; known: boolean; dim: boolean; chosen: boolean };
type MapNode = FlowNode<MapData, 'map'>;

const KIND_STYLE: Record<Kind, string> = {
  goal: 'border-ink bg-ink text-paper font-medium',
  skill: 'border-ink-3 bg-paper text-ink font-medium',
  concept: 'border-rule-2 bg-paper text-ink',
};
const KIND_LABEL: Record<Kind, string> = { goal: 'Goal', skill: 'Skill', concept: 'Concept' };

const MapCard = memo(function MapCard({ data }: NodeProps<MapNode>) {
  return (
    <div
      className={cn(
        'flex cursor-pointer flex-col justify-center rounded-lg border px-3.5 transition-[opacity,box-shadow] duration-[var(--dur-short)]',
        KIND_STYLE[data.kind],
        data.kind === 'concept' && data.known && 'border-known/50 bg-known-soft',
        data.dim && 'opacity-25',
        data.chosen && 'shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--target)]',
      )}
      style={{ width: NODE_W, height: NODE_H }}
    >
      <span className={cn('text-[0.9375rem] leading-tight', data.sub ? 'truncate' : 'line-clamp-2')}>{data.label}</span>
      {data.sub && <span className={cn('truncate text-[0.8125rem]', data.kind === 'goal' ? 'text-paper/70' : 'text-ink-3')}>{data.sub}</span>}
      <Handle type="target" position={Position.Left} isConnectable={false} className="!pointer-events-none !opacity-0" />
      <Handle type="source" position={Position.Right} isConnectable={false} className="!pointer-events-none !opacity-0" />
    </div>
  );
});
type HeadingNode = FlowNode<{ label: string }, 'heading'>;
const ColumnHeading = memo(function ColumnHeading({ data }: NodeProps<HeadingNode>) {
  return <div className="pointer-events-none flex items-end border-b border-rule-2 pb-1.5 text-sm font-medium text-ink-2" style={{ width: NODE_W, height: NODE_H / 2 }}>{data.label}</div>;
});
const nodeTypes = { map: MapCard, heading: ColumnHeading };

const COL = NODE_W + 110;
const ROW = NODE_H + 26;

/** Concepts by stage on the left (read left to right, like the lines), then the skills they belong to, then goals. Deterministic. */
function useLayout() {
  return useMemo(() => {
    const order = [...concepts].sort((a, b) => graph.order[a.id] - graph.order[b.id]).map(c => c.id);
    const conceptLay = layered(order, id => directRequires(graph, id));
    const stageCount = Math.max(...[...conceptLay.placed.values()].map(p => p.layer)) + 1;
    const tallest = Math.max(skills.length, goals.length, ...[...conceptLay.placed.values()].map(p => p.row + 1));
    const column = (ids: string[], x: number) => ids.map((id, i) => [id, { x, y: (i + (tallest - ids.length) / 2) * ROW }] as const);
    const skillX = stageCount * COL;
    const pos = new Map<string, { x: number; y: number }>([
      ...[...conceptLay.placed].map(([id, p]) => [id, { x: p.layer * COL, y: p.y }] as const),
      ...column(skills.map(s => s.id), skillX),
      ...column(goals.map(g => g.id), skillX + COL),
    ]);
    // Column headings, so the layout reads at a glance.
    const top = Math.min(...[...pos.values()].map(p => p.y)) - ROW;
    const headings = [
      ...Array.from({ length: stageCount }, (_, i) => ({ id: `heading:stage-${i}`, label: i === 0 ? 'Stage 1: start here' : `Stage ${i + 1}`, x: i * COL })),
      { id: 'heading:skills', label: 'Skills', x: skillX },
      { id: 'heading:goals', label: 'Goals', x: skillX + COL },
    ].map(h => ({ ...h, y: top }));
    // Every line runs left to right: from what to learn first to what builds on it, and from a concept to its skill and goal.
    const edges: FlowEdge[] = graph.edges
      .filter(e => pos.has(e.from) && pos.has(e.to) && (e.type === 'requires' || e.type === 'implements' || (e.type === 'part_of' && node(e.to)?.type === 'goal')))
      .map(e => ({
        id: `${e.type}:${e.from}:${e.to}`,
        source: e.type === 'requires' ? e.to : e.from,
        target: e.type === 'requires' ? e.from : e.to,
        focusable: false,
        style: { stroke: e.type === 'requires' ? 'var(--ink-3)' : 'var(--rule-2)', strokeDasharray: e.type === 'requires' ? undefined : '4 5', opacity: 0.8 },
      }));
    return { pos, edges, headings };
  }, []);
}

function neighbours(id: string) {
  const ids = new Set([id]);
  for (const e of graph.edges) { if (e.from === id) ids.add(e.to); if (e.to === id) ids.add(e.from); }
  return ids;
}

export function MapExplorer() {
  return <ReactFlowProvider><Explorer /></ReactFlowProvider>;
}

function Explorer() {
  const { pos, edges, headings } = useLayout();
  const known = useKnown();
  const knownAll = useMemo(() => closureOf(known), [known]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const { setCenter } = useReactFlow();
  const near = chosen ? neighbours(chosen) : null;

  const headingNodes: HeadingNode[] = headings.map(h => ({
    id: h.id, type: 'heading', position: { x: h.x, y: h.y }, width: NODE_W, height: NODE_H / 2, draggable: false, connectable: false, selectable: false, focusable: false,
    data: { label: h.label },
  }));
  const nodes: (MapNode | HeadingNode)[] = [...headingNodes, ...[...pos].map(([id, p]): MapNode => {
    const n = node(id)!;
    const kind = n.type as Kind;
    return {
      id, type: 'map', position: p, width: NODE_W, height: NODE_H, draggable: false, connectable: false,
      ariaLabel: `${n.name}, ${KIND_LABEL[kind].toLowerCase()}`,
      data: {
        label: n.name, kind, known: knownAll.has(id), chosen: chosen === id, dim: !!near && !near.has(id),
        // The column heading already says what a card is; name the technology only once there is more than one.
        sub: kind === 'concept' && technologies.length > 1 ? techOf(id)?.name : undefined,
      },
    };
  })];
  // Calm by default: only "learn first" lines. Skill and goal links appear around what you select.
  const shownEdges = edges.map(e => ({
    ...e,
    hidden: near ? !(near.has(e.source) && near.has(e.target)) : !e.id.startsWith('requires:'),
  }));

  const matches = q.trim() ? [...pos.keys()].filter(id => node(id)!.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const fly = (id: string) => {
    const p = pos.get(id)!;
    setChosen(id);
    setCenter(p.x + NODE_W / 2, p.y + NODE_H / 2, { zoom: 1.1, duration: 500 });
    setQ('');
  };
  const c = chosen ? node(chosen) : null;

  return (
    <ReactFlow
      nodes={nodes}
      edges={shownEdges}
      nodeTypes={nodeTypes}
      onNodeClick={(_, n) => { if (n.type === 'map') setChosen(n.id === chosen ? null : n.id); }}
      onPaneClick={() => setChosen(null)}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      fitView
      fitViewOptions={{ padding: { top: '88px', bottom: '64px', x: '32px' } }}
      minZoom={0.15}
      maxZoom={1.6}
      proOptions={{ hideAttribution: true }}
      className="!bg-paper-2"
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--rule-2)" />
      <Panel position="top-left" className="!m-4 w-[min(360px,calc(100vw-2rem))]">
        <label className="relative block">
          <span className="sr-only">Find on the map</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && matches[0]) fly(matches[0]); }}
            placeholder="Find a concept, skill or goal"
            className="h-10 w-full rounded-md border border-rule-2 bg-paper pr-3 pl-9 text-[0.9375rem] text-ink shadow-[var(--shadow-pop)] transition-[border-color] duration-[var(--dur-micro)] placeholder:text-ink-3 hover:border-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </label>
        {matches.length > 0 && (
          <ul className="mt-1 overflow-clip rounded-md border border-rule bg-paper p-1 shadow-[var(--shadow-pop)]">
            {matches.map(id => (
              <li key={id}>
                <button type="button" onClick={() => fly(id)} className="flex min-h-9 w-full items-center justify-between gap-3 rounded-sm px-2.5 text-left text-[0.9375rem] transition-colors hover:bg-paper-3 active:bg-rule">
                  <span className="font-medium">{node(id)!.name}</span>
                  <span className="text-[0.8125rem] text-ink-3">{node(id)!.type === 'concept' ? techOf(id)?.name : KIND_LABEL[node(id)!.type as Kind]}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {q.trim() && !matches.length && (
          <p className="mt-1 rounded-md border border-rule bg-paper px-3 py-2 text-sm text-ink-2 shadow-[var(--shadow-pop)]">Nothing on the map by that name yet.</p>
        )}
      </Panel>
      {c && (
        <Panel position="bottom-right" className="!m-4 w-[min(340px,calc(100vw-2rem))] rounded-xl border border-rule bg-paper p-5 shadow-[var(--shadow-pop)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-ink-3">{c.type === 'concept' ? techOf(c.id)?.name : KIND_LABEL[c.type as Kind]}</p>
              <h2 className="mt-0.5 text-[1.375rem] leading-tight tracking-[-0.02em]">{c.name}</h2>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setChosen(null)} aria-label="Close details" className="-mt-1 -mr-2"><X /></Button>
          </div>
          <p className="mt-2 text-[0.9375rem] text-ink-2">{c.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.type === 'concept' && <Link href={hrefOf(c.id)} className={buttonVariants({ size: 'sm' })}>See what to learn first</Link>}
            {c.type === 'concept' && readable(c.id) && <Link href={readHref(c.id)} className={buttonVariants({ variant: 'outline', size: 'sm' })}>Read it</Link>}
            {c.type === 'skill' && <Link href={skillHref(c.id)} className={buttonVariants({ size: 'sm' })}>Open the skill</Link>}
            {c.type === 'goal' && <Link href={goalHref(c.id)} className={buttonVariants({ size: 'sm' })}>Open the goal</Link>}
          </div>
        </Panel>
      )}
      <Panel position="top-right" className="!m-4 hidden max-w-[calc(100vw-26rem)] flex-wrap gap-x-4 gap-y-1 rounded-md border border-rule bg-paper px-3 py-2 text-[0.8125rem] text-ink-3 sm:flex">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-ink" />Goal</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-[1.5px] border-ink-3" />Skill</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-rule-2 bg-paper" />Concept</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-known/50 bg-known-soft" />Known to you</span>
        <span className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-ink-3" />Learn first</span>
        <span>Select anything to see what it connects to</span>
      </Panel>
      <Controls showInteractive={false} position="bottom-left" />
    </ReactFlow>
  );
}
