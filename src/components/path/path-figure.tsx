// A static, server-rendered drawing of a real learning path. No client JavaScript.
// `vertical` stacks the layers top to bottom (foundations first) so a phone sees the whole path.
import { graph, nameOf } from '@/lib/data';
import { directRequires, path, type NodeState } from '@/lib/graph';
import { layered, NODE_H, NODE_W } from '@/lib/layout';
import { cn } from '@/lib/utils';

const BOX: Record<NodeState, string> = {
  known: 'fill-known-soft stroke-known/60',
  missing: 'fill-paper stroke-rule-2',
  target: 'fill-paper stroke-target',
};
const V_COL_GAP = 20;
const V_ROW_GAP = 48;

export function PathFigure({
  target, known = [], className, pad = 24, vertical = false,
}: { target: string; known?: string[]; className?: string; pad?: number; vertical?: boolean }) {
  const steps = path(graph, target, known);
  const ids = steps.map(s => s.id);
  const lay = layered(ids, id => directRequires(graph, id));
  const rowsInLayer = new Map<number, number>();
  for (const p of lay.placed.values()) rowsInLayer.set(p.layer, (rowsInLayer.get(p.layer) ?? 0) + 1);
  const widest = Math.max(...rowsInLayer.values());

  // Positions in the chosen orientation; vertical rows centre each layer across the widest one.
  const pos = new Map([...lay.placed].map(([id, p]) => {
    if (!vertical) return [id, { x: p.x, y: p.y }];
    const offset = ((widest - (rowsInLayer.get(p.layer) ?? 1)) * (NODE_W + V_COL_GAP)) / 2;
    return [id, { x: offset + p.row * (NODE_W + V_COL_GAP), y: p.layer * (NODE_H + V_ROW_GAP) }];
  }));
  const layers = Math.max(...[...lay.placed.values()].map(p => p.layer)) + 1;
  const width = vertical ? widest * NODE_W + (widest - 1) * V_COL_GAP : lay.width;
  const height = vertical ? layers * NODE_H + (layers - 1) * V_ROW_GAP : lay.height;
  const start = steps.find(s => s.ready && s.state === 'missing')?.id;
  const inSet = new Set(ids);

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      className={cn('h-auto w-full', className)}
      role="img"
      aria-label={`What to learn before ${nameOf(target)}: ${ids.length - 1} concepts, in order`}
    >
      <g fill="none" strokeWidth="1.5">
        {ids.flatMap(id => graph.edges.filter(e => e.type === 'requires' && e.from === id && inSet.has(e.to)).map(e => {
          const a = pos.get(e.to)!, b = pos.get(id)!;
          const d = vertical
            ? (() => { const x1 = a.x + NODE_W / 2, y1 = a.y + NODE_H, x2 = b.x + NODE_W / 2, y2 = b.y, dy = (y2 - y1) / 2; return `M${x1} ${y1}C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}`; })()
            : (() => { const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2, dx = (x2 - x1) / 2; return `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`; })();
          return <path key={`${e.to}-${id}`} d={d} strokeDasharray={e.status === 'draft' ? '5 5' : undefined} className={id === target ? 'stroke-ink-3' : 'stroke-rule-2'} />;
        }))}
      </g>
      {steps.map(s => {
        const p = pos.get(s.id)!;
        const label = nameOf(s.id);
        const isStart = s.id === start;
        const max = isStart ? 14 : 24;
        return (
          <g key={s.id} transform={`translate(${p.x} ${p.y})`}>
            <rect width={NODE_W} height={NODE_H} rx="8" strokeWidth={isStart ? 1.5 : s.state === 'target' ? 2 : 1} className={isStart ? 'fill-learn-soft stroke-learn' : BOX[s.state]} />
            <g transform={`translate(22 ${NODE_H / 2})`}>
              {s.state === 'known' && <><circle r="7" className="fill-known" /><path d="M-3.2 .2l2.1 2.2 4.3-4.6" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="stroke-paper" /></>}
              {s.state === 'missing' && <circle r="6.1" fill="none" strokeWidth="1.8" className="stroke-learn" />}
              {s.state === 'target' && <><circle r="6.1" fill="none" strokeWidth="1.8" className="stroke-target" /><circle r="2.6" className="fill-target" /></>}
            </g>
            <text x="40" y={NODE_H / 2} dominantBaseline="central" className={cn('font-sans text-[15px] font-medium', s.state === 'target' ? 'fill-ink font-semibold' : 'fill-ink')}>
              {label.length > max ? `${label.slice(0, max - 1)}…` : label}
            </text>
            {isStart && (
              <text x={NODE_W - 14} y={NODE_H / 2} dominantBaseline="central" textAnchor="end" className="fill-learn-ink font-sans text-[13px] font-medium">
                Start here
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
