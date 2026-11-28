'use client';
// A technology's learning order drawn as strata: stage 1 is the ground at the bottom, and each stage
// rests on the ones below it. The stage is the layer from lib/layout (the longest chain of
// "learn first" beneath a concept), so there is no new algorithm. Clay marks only the stage you are at.
import Link from 'next/link';
import { useMemo } from 'react';
import { StateGlyph } from '@/components/path/state-glyph';
import { graph, hrefOf, nameOf } from '@/lib/data';
import { directRequires } from '@/lib/graph';
import { layered } from '@/lib/layout';
import { closureOf, useKnown } from '@/lib/known';
import { cn } from '@/lib/utils';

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
  // You are at the lowest stage that still has something to learn.
  const here = stages.findIndex(s => s.some(id => !knownAll.has(id)));

  return (
    <div>
      <p className="num text-[0.9375rem] text-ink-2" aria-live="polite">
        {knownCount ? `You know ${knownCount} of ${ids.length}.` : `${ids.length} concepts in ${stages.length} stages.`} Start at the base and build up.
      </p>
      {/* Drawn top down as the ground lies: the base is the last row. Read in order, it is the first. */}
      <ol className="mt-4 flex flex-col-reverse overflow-clip rounded-xl border border-rule" aria-label="Stages, from the base up">
        {stages.map((stage, i) => (
          <li
            key={i}
            className={cn(
              'grid gap-x-6 gap-y-2 border-rule px-4 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:px-5 [&:not(:last-child)]:border-t',
              i % 2 ? 'bg-paper' : 'bg-paper-2',
              i === here && 'shadow-[inset_3px_0_0_var(--learn)]',
            )}
          >
            <div>
              <p className="text-sm font-medium">{i === 0 ? 'Stage 1, the base' : `Stage ${i + 1}`}</p>
              <p className={cn('text-[0.8125rem]', i === here ? 'font-medium text-learn-ink' : 'text-ink-3')}>
                {i === here ? 'You are here' : i === 0 ? 'Nothing to learn first' : `Rests on stage ${i}`}
              </p>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {stage.map(id => (
                <li key={id}>
                  <Link
                    href={hrefOf(id)}
                    className={cn(
                      'group inline-flex h-9 items-center gap-2 rounded-md border px-2.5 text-[0.9375rem] font-medium transition-colors duration-[var(--dur-micro)] active:bg-paper-3',
                      knownAll.has(id) ? 'border-known/40 bg-known-soft hover:border-known' : 'border-rule-2 bg-paper hover:border-ink-3',
                    )}
                  >
                    <StateGlyph state={knownAll.has(id) ? 'known' : 'missing'} />
                    <span className="group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(id)}</span>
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
