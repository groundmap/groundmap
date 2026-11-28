'use client';
// The whole map: goals, universal skills and every concept, laid out by learning depth.
// Select anything to see what it connects to; search flies to it.
import { memo, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Background, BackgroundVariant, Controls, Handle, MiniMap, Panel, Position, ReactFlow, ReactFlowProvider, useReactFlow,
  type Edge as FlowEdge, type Node as FlowNode, type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import { Search, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { concepts, goalHref, goals, graph, hrefOf, node, readable, readHref, skillHref, skills, techOf } from '@/lib/data';
import { directRequires } from '@/lib/graph';
import { layered, NODE_H, NODE_W } from '@/lib/layout';
import { closureOf, useKnown } from '@/lib/known';
import { cn } from '@/lib/utils';

type Kind = 'goal' | 'skill' | 'concept';
type MapData = { label: string; kind: Kind; sub?: string; known: boolean; dim: boolean; chosen: boolean };
type MapNode = FlowNode<MapData, 'map'>;

const KIND_STYLE: Record<Kind, string> = {
  goal: 'border-ink bg-ink text-paper font-semibold',
  skill: 'border-contour-strong bg-paper text-ink font-semibold',
  concept: 'border-rule-2 bg-paper text-ink',
};

const MapCard = memo(function MapCard({ data }: NodeProps<MapNode>) {
  return (
    <div
      className={cn(
        'flex flex-col justify-center rounded-lg border px-3.5 transition-opacity duration-200',
        KIND_STYLE[data.kind],
        data.kind === 'concept' && data.known && 'border-known bg-known-wash',
        data.dim && 'opacity-25',
        data.chosen && 'outline-2 outline-offset-4 outline-signal',
      )}
      style={{ width: NODE_W, height: NODE_H }}
    >
      <span className="truncate text-[0.9375rem] leading-tight">{data.label}</span>
      {data.sub && <span className={cn('truncate text-xs', data.kind === 'goal' ? 'text-paper/75' : 'text-ink-3')}>{data.sub}</span>}
      <Handle type="target" position={Position.Left} isConnectable={false} className="!pointer-events-none !opacity-0" />
      <Handle type="source" position={Position.Right} isConnectable={false} className="!pointer-events-none !opacity-0" />
    </div>
  );
});
const nodeTypes = { map: MapCard };

const COL = NODE_W + 110;
const ROW = NODE_H + 26;

/** Goals in column 0, skills in column 1, concepts from column 2 by learning depth. Deterministic. */
function useLayout() {
  return useMemo(() => {
    const order = [...concepts].sort((a, b) => graph.order[a.id] - graph.order[b.id]).map(c => c.id);
    const conceptLay = layered(order, id => directRequires(graph, id));
    const tallest = Math.max(skills.length, goals.length, ...[...conceptLay.placed.values()].map(p => p.row + 1));
    const column = (ids: string[], x: number) => ids.map((id, i) => [id, { x, y: (i + (tallest - ids.length) / 2) * ROW }] as const);
    const pos = new Map<string, { x: number; y: number }>([
      ...column(goals.map(g => g.id), 0),
      ...column(skills.map(s => s.id), COL),
      ...[...conceptLay.placed].map(([id, p]) => [id, { x: 2 * COL + p.layer * COL, y: p.y }] as const),
    ]);
    // Every edge runs from what sits on the left (goal, skill, prerequisite) to what builds on it.
    const edges: FlowEdge[] = graph.edges
      .filter(e => pos.has(e.from) && pos.has(e.to) && (e.type === 'requires' || e.type === 'implements' || (e.type === 'part_of' && node(e.to)?.type === 'goal')))
      .map(e => ({
        id: `${e.type}:${e.from}:${e.to}`,
        source: e.to,
        target: e.from,
        focusable: false,
        style: { stroke: e.type === 'requires' ? 'var(--ink-3)' : 'var(--contour)', strokeDasharray: e.type === 'requires' ? undefined : '4 5', opacity: 0.7 },
      }));
    return { pos, edges };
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
  const { pos, edges } = useLayout();
  const known = useKnown();
  const knownAll = useMemo(() => closureOf(known), [known]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const { setCenter } = useReactFlow();
  const near = chosen ? neighbours(chosen) : null;

  const nodes: MapNode[] = [...pos].map(([id, p]) => {
    const n = node(id)!;
    const kind = n.type as Kind;
    return {
      id, type: 'map', position: p, draggable: false, connectable: false,
      ariaLabel: `${n.name}, ${kind}`,
      data: {
        label: n.name, kind, known: knownAll.has(id), chosen: chosen === id, dim: !!near && !near.has(id),
        sub: kind === 'concept' ? techOf(id)?.name : kind === 'skill' ? 'Universal skill' : 'Goal',
      },
    };
  });
  const shownEdges = near ? edges.map(e => ({ ...e, hidden: !(near.has(e.source) && near.has(e.target)) })) : edges;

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
      onNodeClick={(_, n) => setChosen(n.id === chosen ? null : n.id)}
      onPaneClick={() => setChosen(null)}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      fitView
      fitViewOptions={{ padding: 0.12 }}
      minZoom={0.15}
      maxZoom={1.6}
      proOptions={{ hideAttribution: true }}
      className="!bg-paper-2"
    >
      <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="var(--rule-2)" />
      <Panel position="top-left" className="!m-4 w-[min(360px,calc(100vw-2rem))]">
        <label className="relative block">
          <span className="sr-only">Find on the map</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && matches[0]) fly(matches[0]); }}
            placeholder="Find a concept, skill or goal"
            className="h-11 w-full rounded-lg border border-rule-2 bg-paper pr-3 pl-9 text-base text-ink shadow-[var(--shadow-pop)] placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </label>
        {matches.length > 0 && (
          <ul className="mt-1 overflow-clip rounded-lg border border-rule bg-paper shadow-[var(--shadow-pop)]">
            {matches.map(id => (
              <li key={id}>
                <button type="button" onClick={() => fly(id)} className="flex min-h-10 w-full items-center justify-between gap-3 px-3 text-left hover:bg-paper-2 active:bg-paper-3">
                  <span className="font-medium">{node(id)!.name}</span>
                  <span className="text-xs text-ink-3">{node(id)!.type === 'concept' ? techOf(id)?.name : node(id)!.type}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {c && (
        <Panel position="top-right" className="!m-4 w-[min(340px,calc(100vw-2rem))] rounded-xl border border-rule bg-paper p-5 shadow-[var(--shadow-pop)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-ink-3">{c.type === 'concept' ? techOf(c.id)?.name : c.type === 'skill' ? 'Universal skill' : 'Goal'}</p>
              <h2 className="mt-1 text-[1.5rem] leading-tight">{c.name}</h2>
            </div>
            <button type="button" onClick={() => setChosen(null)} aria-label="Close" className="rounded-md p-1 text-ink-3 hover:bg-paper-2 hover:text-ink"><X className="size-4" /></button>
          </div>
          <p className="mt-2 text-[0.9375rem] text-ink-2">{c.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {c.type === 'concept' && <Link href={hrefOf(c.id)} className={buttonVariants({ size: 'sm' })}>Open its path</Link>}
            {c.type === 'concept' && readable(c.id) && <Link href={readHref(c.id)} className={buttonVariants({ variant: 'outline', size: 'sm' })}>Read it</Link>}
            {c.type === 'skill' && <Link href={skillHref(c.id)} className={buttonVariants({ size: 'sm' })}>Open the skill</Link>}
            {c.type === 'goal' && <Link href={goalHref(c.id)} className={buttonVariants({ size: 'sm' })}>Open the goal</Link>}
          </div>
        </Panel>
      )}
      <Panel position="bottom-right" className="!m-4 hidden flex-wrap gap-x-4 gap-y-1 rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink-3 sm:flex">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm bg-ink" />Goal</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-2 border-contour-strong" />Universal skill</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-rule-2" />Concept</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-known bg-known-wash" />Known to you</span>
        <span className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-ink-3" />Learn first</span>
        <span className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-dashed border-contour" />Belongs to</span>
      </Panel>
      <Controls showInteractive={false} position="bottom-left" />
      <MiniMap position="bottom-left" pannable zoomable className="!left-14 hidden sm:block" nodeColor="var(--rule-2)" maskColor="var(--paper-2)" />
    </ReactFlow>
  );
}
