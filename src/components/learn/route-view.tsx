'use client';
// The list: the same path as the map, as ordered steps you can work through.
// Each step says why the next concept needs it, links its doc, and records how well you know it.
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { LevelPicker } from '@/components/learn/level-picker';
import { changeLevel, openDoc } from '@/components/learn/actions';
import { StateGlyph } from '@/components/path/state-glyph';
import { Tag } from '@/components/ui/tag';
import { graph, nameOf, node, readable, readHref, shortUrl } from '@/lib/data';
import type { PathStep } from '@/lib/graph';
import type { Level, Levels } from '@/lib/learn';
import { cn } from '@/lib/utils';

export function RouteView({
  target, steps, startId, levels, knownAll, selected, onSelect, readOnly,
}: {
  target: string; steps: PathStep[]; startId?: string; levels: Levels; knownAll: ReadonlySet<string>;
  selected: string; onSelect: (id: string) => void; readOnly?: boolean;
}) {
  const inPath = new Set(steps.map(s => s.id));
  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-5 pb-24 sm:px-6">
      <ol aria-label={`Steps to ${nameOf(target)}`} className="overflow-clip rounded-xl border border-rule bg-paper">
        {steps.map((s, i) => {
          const n = node(s.id)!;
          const isTarget = s.id === target;
          const isStart = s.id === startId;
          const implied = !levels[s.id] && knownAll.has(s.id);
          // Why this step matters: the concepts on this path that need it.
          const needs = graph.edges.filter(e => e.type === 'requires' && e.to === s.id && inPath.has(e.from) && e.why);
          return (
            <motion.li
              key={s.id}
              layout="position"
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              aria-current={selected === s.id ? 'step' : undefined}
              className={cn(
                'relative border-b border-rule p-4 transition-colors duration-[var(--dur-short)] last:border-b-0 sm:px-5',
                selected === s.id && 'bg-target-soft/60 shadow-[inset_3px_0_0_var(--target)]',
              )}
            >
              <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
                <span className="num pt-0.5 text-right font-mono text-sm text-ink-3">{isTarget ? '' : i + 1}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <StateGlyph state={s.state} />
                    <button type="button" onClick={() => onSelect(s.id)} className={cn('rounded-sm text-left text-[1.0625rem] font-medium hover:underline hover:decoration-target hover:underline-offset-4', s.state === 'known' && !isTarget && 'text-ink-2')}>
                      {n.name}
                    </button>
                    {isStart && <Tag tone="learn">Start here</Tag>}
                    {isTarget && <Tag tone="target">You picked this</Tag>}
                    {implied && <span className="text-[0.8125rem] text-ink-3">Known through a later step</span>}
                  </div>
                  <p className="mt-1 text-[0.9375rem] text-ink-2">{n.summary}</p>
                  {needs.length > 0 && s.state !== 'known' && (
                    <ul className="mt-2.5 grid gap-1.5">
                      {needs.map(e => (
                        <li key={e.from} className="text-[0.9375rem] leading-snug text-ink">
                          <span className="text-ink-3">Needed for {nameOf(e.from)}: </span>{e.why}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    {readable(s.id) ? (
                      <Link href={readHref(s.id, target)} className="link inline-flex min-h-9 items-center gap-1.5 text-[0.9375rem] font-medium">
                        <BookOpen className="size-4" aria-hidden="true" />
                        Read it here
                      </Link>
                    ) : n.doc ? (
                      <a
                        href={n.doc}
                        target="_blank"
                        rel="noopener"
                        onClick={e => { e.preventDefault(); openDoc(s.id, n.doc!); }}
                        className="link inline-flex min-h-9 items-center gap-1.5 text-[0.9375rem] font-medium"
                      >
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                        Read on {shortUrl(n.doc).split('/')[0]}
                      </a>
                    ) : <span />}
                    <LevelPicker
                      compact
                      label={`How well do you know ${n.name}?`}
                      value={(levels[s.id] ?? 0) as Level}
                      onChange={l => changeLevel(s.id, l)}
                      disabled={readOnly}
                    />
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
