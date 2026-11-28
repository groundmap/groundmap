'use client';
// A goal, worked out from the graph: every concept it needs (and what they build on),
// how much of it you know, and the one concept to learn next.
import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useQueryState } from 'nuqs';
import { buttonVariants } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { StateGlyph } from '@/components/path/state-glyph';
import { YourLevel, usePathProgress } from '@/components/learn/progress';
import { openDoc } from '@/components/learn/actions';
import { graph, hrefOf, listOf, nameOf, node, slugOf, stepsBefore, techOf, technologies } from '@/lib/data';
import { closureOf, useKnown } from '@/lib/known';
import { cn } from '@/lib/utils';

export interface GoalSection { skill: string; concepts: string[] }

export function GoalBoard({ sections: allSections }: { sections: GoalSection[] }) {
  const known = useKnown();
  const [stack, setStack] = useQueryState('stack');
  const techsHere = technologies.filter(t => allSections.some(s => s.concepts.some(c => techOf(c)?.id === t.id)));
  const sections = useMemo(
    () => allSections
      .map(s => ({ ...s, concepts: s.concepts.filter(c => !stack || slugOf(techOf(c)?.id ?? '') === stack) }))
      .filter(s => s.concepts.length),
    [allSections, stack],
  );
  const all = useMemo(() => {
    const ids = new Set<string>();
    for (const s of sections) for (const c of s.concepts) { ids.add(c); graph.ancestors[c]?.forEach(a => ids.add(a)); }
    return [...ids].sort((a, b) => graph.order[a] - graph.order[b]);
  }, [sections]);
  const techNames = listOf([...new Set(sections.flatMap(s => s.concepts.map(c => techOf(c)?.name ?? '')))].filter(Boolean));
  const knownAll = useMemo(() => closureOf(known), [known]);
  const knownCount = all.filter(id => knownAll.has(id)).length;
  // The next concept: earliest in learning order that you don't know and whose own steps you do.
  const next = all.find(id => !knownAll.has(id) && (graph.ancestors[id] ?? []).every(a => knownAll.has(a)));

  return (
    <>
      {techsHere.length > 1 && (
        <Segmented
          className="mt-8"
          label="Technology"
          value={stack ?? 'all'}
          onChange={v => setStack(v === 'all' ? null : v)}
          options={[{ value: 'all', label: 'All' }, ...techsHere.map(t => ({ value: slugOf(t.id), label: t.name }))]}
        />
      )}
      <div className="mt-10 grid overflow-clip rounded-xl border border-rule bg-paper lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* A first visit leads with what the goal holds; a big count only appears once there is progress to show. */}
        {knownCount ? (
          <div className="p-6 sm:p-8">
            <p className="num text-[3rem] leading-none font-medium tracking-[-0.03em]">
              {knownCount}<span className="text-ink-3"> of {all.length}</span>
            </p>
            <p className="mt-2 text-[0.9375rem] text-ink-2">concepts in this goal you can explain</p>
            <div className="mt-4 flex flex-wrap gap-0.5" aria-hidden="true">
              {all.map(id => <span key={id} className={cn('h-1.5 w-3.5 rounded-full', knownAll.has(id) ? 'bg-known' : 'bg-rule-2')} />)}
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            <p className="text-[1.375rem] leading-snug font-medium tracking-[-0.015em]">{all.length} concepts, in the order to learn them</p>
            <p className="mt-2 max-w-[40ch] text-[0.9375rem] text-ink-2">Mark what you already know on any concept page, and your progress shows here.</p>
          </div>
        )}
        {next ? (
          <div className="border-t border-rule bg-paper-2 p-6 sm:p-8 lg:border-t-0 lg:border-l">
            <p className="text-sm text-ink-3">Next up</p>
            <p className="mt-1 text-[1.75rem] leading-tight font-medium tracking-[-0.02em]">{nameOf(next)}</p>
            <p className="mt-1.5 max-w-[52ch] text-[0.9375rem] text-ink-2">{node(next)?.summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link href={hrefOf(next)} className={buttonVariants({ size: 'lg' })}>Open {nameOf(next)}</Link>
              {node(next)?.doc && (
                <a href={node(next)!.doc} target="_blank" rel="noopener" onClick={e => { e.preventDefault(); openDoc(next, node(next)!.doc!); }} className="link inline-flex items-center gap-1 text-[0.9375rem] font-medium">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  Read the official doc
                </a>
              )}
            </div>
          </div>
        ) : (
          <p className="border-t border-rule bg-paper-2 p-6 text-[1.375rem] leading-snug font-medium sm:p-8 lg:border-t-0 lg:border-l">
            You can explain every concept in this goal in {techNames}.
          </p>
        )}
      </div>

      <div className="mt-16 grid gap-14">
        {sections.map(s => (
          <section key={s.skill} aria-labelledby={`s-${s.skill}`} className="grid gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
            <div>
              <h2 id={`s-${s.skill}`} className="text-h3">{nameOf(s.skill)}</h2>
              <p className="mt-1.5 max-w-[38ch] text-[0.9375rem] text-ink-3">{node(s.skill)?.summary}</p>
            </div>
            <ul className="overflow-clip rounded-xl border border-rule bg-paper">
              {s.concepts.map(c => <ConceptRow key={c} id={c} known={knownAll.has(c)} />)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function ConceptRow({ id, known }: { id: string; known: boolean }) {
  const p = usePathProgress(id);
  return (
    <li className="border-b border-rule last:border-b-0">
      <Link href={hrefOf(id)} className="group grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3 transition-colors hover:bg-paper-2 active:bg-paper-3">
        <StateGlyph state={known ? 'known' : 'missing'} />
        <span className="min-w-0">
          <span className="block font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(id)}</span>
          <YourLevel id={id} />
        </span>
        <span className="num text-right text-sm text-ink-3">
          {known ? 'Known' : stepsBefore(id) === 0 ? 'Nothing to learn first' : p.next ? `${p.known} of ${p.total} known, next ${nameOf(p.next)}` : `Ready, ${p.total} known`}
        </span>
      </Link>
    </li>
  );
}
