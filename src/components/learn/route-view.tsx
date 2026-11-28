'use client';
// The Route: the same path as the Map, as an ordered climb you can work through.
// Each step says why the next concept needs it, links its doc, and records how well you know it.
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { LevelPicker } from '@/components/learn/level-picker';
import { changeLevel, openDoc } from '@/components/learn/actions';
import { StateGlyph } from '@/components/path/state-glyph';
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
    <ol aria-label={`Route to ${nameOf(target)}`} className="mx-auto grid w-full max-w-[760px] gap-3 px-4 pt-2 pb-24 sm:px-7">
      {steps.map((s, i) => {
        const n = node(s.id)!;
        const isTarget = s.id === target;
        const isStart = s.id === startId;
        const implied = !levels[s.id] && knownAll.has(s.id);
        // Why this step matters: the edges from the concepts on this path that need it.
        const needs = graph.edges.filter(e => e.type === 'requires' && e.to === s.id && inPath.has(e.from) && e.why);
        return (
          <motion.li
            key={s.id}
            layout="position"
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            aria-current={selected === s.id ? 'step' : undefined}
            className={cn(
              'group relative rounded-xl border bg-paper p-4 transition-[border-color,background-color] duration-200 sm:p-5',
              isTarget ? 'border-signal-edge' : isStart ? 'border-missing' : 'border-rule',
              s.state === 'known' && !isTarget && 'bg-paper-2',
              selected === s.id && 'outline-2 outline-offset-2 outline-signal',
            )}
          >
            <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
              <span className="num mt-0.5 w-6 shrink-0 text-right font-display text-xl leading-none font-semibold text-contour-strong">
                {isTarget ? '' : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={cn(isTarget && 'text-signal')}><StateGlyph state={s.state} /></span>
                  <button type="button" onClick={() => onSelect(s.id)} className="text-left font-display text-[1.375rem] leading-tight font-semibold hover:underline hover:decoration-signal hover:underline-offset-4">
                    {n.name}
                  </button>
                  {isStart && <span className="rounded-md bg-missing-wash px-1.5 py-0.5 text-[0.8125rem] font-semibold text-missing-ink">Start here</span>}
                  {isTarget && <span className="rounded-md bg-signal-wash px-1.5 py-0.5 text-[0.8125rem] font-semibold text-signal">Your summit</span>}
                  {implied && <span className="text-[0.8125rem] text-ink-3">Known through a later step</span>}
                </div>
                <p className="mt-1 text-[0.9375rem] text-ink-2">{n.summary}</p>
                {needs.length > 0 && s.state !== 'known' && (
                  <ul className="mt-3 grid gap-1.5">
                    {needs.map(e => (
                      <li key={e.from} className="text-[0.9375rem] leading-snug text-ink">
                        <span className="text-ink-3">Needed for {nameOf(e.from)}: </span>{e.why}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pl-10">
              {readable(s.id) ? (
                <Link href={readHref(s.id, target)} className="inline-flex min-h-10 items-center gap-1.5 rounded-md text-[0.9375rem] font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">
                  Read it here
                  <BookOpen className="size-4" aria-hidden="true" />
                </Link>
              ) : n.doc ? (
                <a
                  href={n.doc}
                  target="_blank"
                  rel="noopener"
                  onClick={e => { e.preventDefault(); openDoc(s.id, n.doc!); }}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md text-[0.9375rem] font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal"
                >
                  Read it on {shortUrl(n.doc).split('/')[0]}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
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
          </motion.li>
        );
      })}
    </ol>
  );
}
