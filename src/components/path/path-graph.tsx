'use client';
// The learning path as a calm, layered React Flow graph over terrain computed from prerequisite depth.
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Mountain } from 'lucide-react';
import {
  Controls, Handle, Panel, Position, ReactFlow, ReactFlowProvider, ViewportPortal, useReactFlow, useViewportStore,
  type Edge as FlowEdge, type Node as FlowNode, type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import { StateGlyph } from '@/components/path/state-glyph';
import { Button } from '@/components/ui/button';
import { directRequires, type PathStep } from '@/lib/graph';
import { graph, nameOf } from '@/lib/data';
import { layered, NODE_H, NODE_W } from '@/lib/layout';
import { terrain } from '@/lib/terrain';
import { cn } from '@/lib/utils';

type ConceptData = { label: string; state: PathStep['state']; start: boolean; chosen: boolean };
type ConceptFlowNode = FlowNode<ConceptData, 'concept'>;

const STATE_STYLE: Record<PathStep['state'], string> = {
  known: 'border-known bg-known-wash text-ink',
  missing: 'border-missing bg-paper text-ink',
  target: 'border-signal-edge bg-signal text-signal-ink font-semibold',
};

const ConceptNode = memo(function ConceptNode({ data }: NodeProps<ConceptFlowNode>) {
  return (
    <div
      className={cn(
        'relative flex items-center gap-3 rounded-lg border px-3.5 text-[0.9375rem] font-medium shadow-[0_1px_2px_var(--rule)] transition-[background-color,border-color,color] duration-200 ease-out hover:border-ink-3',
        STATE_STYLE[data.state],
        data.chosen && 'outline-2 outline-offset-[5px] outline-signal',
      )}
      style={{ width: NODE_W, height: NODE_H }}
    >
      <StateGlyph state={data.state} />
      <span className="truncate">{data.label}</span>
      {data.start && <span className="ml-auto shrink-0 text-[0.8125rem] font-semibold text-missing-ink">Start here</span>}
      <Handle type="target" position={Position.Left} isConnectable={false} className="!pointer-events-none !opacity-0" />
      <Handle type="source" position={Position.Right} isConnectable={false} className="!pointer-events-none !opacity-0" />
    </div>
  );
});

const nodeTypes = { concept: ConceptNode };

export interface PathGraphProps {
  target: string;
  steps: PathStep[];
  startId?: string;
  selected: string;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
}

export function PathGraph(props: PathGraphProps) {
  return (
    <ReactFlowProvider>
      <Inner {...props} />
    </ReactFlowProvider>
  );
}

function Inner({ target, steps, startId, selected, onSelect, onOpen }: PathGraphProps) {
  const ids = useMemo(() => steps.map(s => s.id), [steps]);
  const idsKey = ids.join(',');
  // Layout and terrain depend only on which concepts are on the path, never on what is known.
  const { placed, width, height } = useMemo(() => layered(ids, id => directRequires(graph, id)), [idsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const ground = useMemo(
    () => terrain([...placed.values()].map(p => ({ x: p.x + NODE_W / 2, y: p.y + NODE_H / 2, elev: p.layer + 1 }))),
    [placed],
  );

  const nodes: ConceptFlowNode[] = steps.map(s => ({
    id: s.id,
    type: 'concept',
    position: { x: placed.get(s.id)!.x, y: placed.get(s.id)!.y },
    data: { label: nameOf(s.id), state: s.state, start: s.id === startId, chosen: s.id === selected },
    ariaLabel: `${nameOf(s.id)}, ${s.state}${s.id === startId ? ', start here' : ''}`,
    draggable: false,
    connectable: false,
  }));

  const edges: FlowEdge[] = useMemo(() => {
    const inSet = new Set(ids);
    return ids.flatMap(id => graph.edges
      .filter(e => e.type === 'requires' && e.from === id && inSet.has(e.to))
      .map(e => ({
        id: `${e.to}->${id}`,
        source: e.to,
        target: id,
        focusable: false,
        style: {
          stroke: id === target ? 'var(--ink-2)' : 'var(--ink-3)',
          strokeDasharray: e.status === 'draft' ? '6 5' : undefined,
          opacity: id === target ? 1 : 0.8,
        },
      })));
  }, [idsKey, target]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodeClick={(_, n) => onSelect(n.id)}
      onNodeDoubleClick={(_, n) => onOpen(n.id)}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      minZoom={0.3}
      maxZoom={1.6}
      proOptions={{ hideAttribution: true }}
      className="!bg-transparent"
    >
      <ViewportPortal>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute overflow-visible"
          style={{ left: ground.x, top: ground.y, width: ground.width, height: ground.height, zIndex: -1 }}
        >
          <g transform={`scale(${ground.cell})`} fill="none" className="stroke-contour">
            {ground.lines.map((l, i) => (
              <path key={i} d={l.d} strokeWidth={l.index ? 1.5 : 0.9} opacity={l.index ? 0.9 : 0.55} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
      </ViewportPortal>
      <Controls showInteractive={false} position="bottom-left" />
      <FitOnChange
        idsKey={idsKey}
        width={width}
        height={height}
        startX={startId ? placed.get(startId)?.x : undefined}
        targetX={placed.get(target)?.x ?? width}
        targetName={nameOf(target)}
      />
    </ReactFlow>
  );
}

const PAD = 48;
const MIN_READABLE_ZOOM = 0.72;

/**
 * Fits the whole path down to a readable zoom. Below that it opens on the step to start with,
 * and offers one control that pans to the summit.
 */
function FitOnChange({ idsKey, width, height, startX, targetX, targetName }: {
  idsKey: string; width: number; height: number; startX?: number; targetX: number; targetName: string;
}) {
  const { setViewport } = useReactFlow();
  const w = useViewportStore(s => s.width);
  const h = useViewportStore(s => s.height);
  const first = useRef(true);
  const [view, setView] = useState<{ zoom: number; y: number; viewW: number } | null>(null);
  const [summitHidden, setSummitHidden] = useState(false);

  useEffect(() => {
    if (!w || !h) return;
    const fit = Math.min(w / (width + PAD * 2), (h - 150) / (height + PAD * 2), 1.15);
    const zoom = Math.max(fit, MIN_READABLE_ZOOM);
    const viewW = w / zoom;
    const fits = width + PAD * 2 <= viewW;
    const x = fits ? (viewW - width) / 2 : -Math.max(-PAD, Math.min((startX ?? width) - PAD, width + PAD - viewW));
    const y = (h / zoom - height) / 2 + 40 / zoom;
    setViewport({ x: x * zoom, y: y * zoom, zoom }, { duration: first.current ? 0 : 300 });
    first.current = false;
    setView({ zoom, y, viewW });
    setSummitHidden(!fits && targetX + NODE_W > -x + viewW);
  }, [idsKey, w, h]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!summitHidden || !view) return null;
  const showSummit = () => {
    const x = -(targetX + NODE_W + PAD - view.viewW);
    setViewport({ x: x * view.zoom, y: view.y * view.zoom, zoom: view.zoom }, { duration: 400 });
    setSummitHidden(false);
  };
  return (
    <Panel position="center-right">
      <Button variant="outline" size="sm" onClick={showSummit} className="shadow-[var(--shadow-pop)]">
        <Mountain aria-hidden="true" />
        View the summit: {targetName}
      </Button>
    </Panel>
  );
}
