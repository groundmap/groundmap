'use client';
// A technology's learning order at a glance: concepts grouped into stages.
// Stage 1 needs nothing first; every later concept builds only on earlier stages.
// The stage is the layer from lib/layout (longest chain of "learn first" before it), so no new algorithm.
import Link from 'next/link';
import { useMemo } from 'react';
import { StateGlyph } from '@/components/path/state-glyph';
import { graph, hrefOf, nameOf } from '@/lib/data';
import { directRequires } from '@/lib/graph';
import { layered } from '@/lib/layout';
import { closureOf, useKnown } from '@/lib/known';

export function StageBoard({ ids }: { ids: string[] }) {
  const known = useKnown();
  const knownAll = useMemo(() => closureOf(known), [known]);
  const stages = useMemo(() => {
    const ordered = [...ids].sort((a, b) => graph.order[a] - graph.order[b]);
    const { placed } = layered(ordered, id => directRequires(graph, id));
    const out: string[][] = [];
    for (const id of ordered) (out[placed.get(id)!.layer] ??= []).push(id);
    return out;
  }, [ids]);
  const knownCount = ids.filter(id => knownAll.has(id)).length;

  return (
    <div>
      <p className="num text-[0.9375rem] text-ink-2" aria-live="polite">
        {knownCount ? `You know ${knownCount} of ${ids.length}.` : `${ids.length} concepts in ${stages.length} stages.`} Work through the stages in order.
      </p>
      <ol className="mt-4 grid gap-px overflow-x-auto rounded-xl border border-rule bg-rule md:auto-cols-[minmax(12rem,1fr)] md:grid-flow-col">
        {stages.map((stage, i) => (
          <li key={i} className="flex flex-col bg-paper">
            <div className="border-b border-rule bg-paper-2 px-4 py-2.5">
              <p className="text-sm font-medium">Stage {i + 1}</p>
              <p className="text-[0.8125rem] text-ink-3">{i === 0 ? 'Nothing to learn first' : 'Builds on earlier stages'}</p>
            </div>
            <ul className="grid gap-0.5 p-2">
              {stage.map(id => (
                <li key={id}>
                  <Link href={hrefOf(id)} className="group flex min-h-10 items-center gap-2.5 rounded-md px-2 text-[0.9375rem] transition-colors duration-[var(--dur-micro)] hover:bg-paper-3 active:bg-rule">
                    <StateGlyph state={knownAll.has(id) ? 'known' : 'missing'} />
                    <span className="truncate font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(id)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
