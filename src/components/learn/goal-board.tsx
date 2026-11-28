'use client';
// A goal, worked out from the graph: every concept it needs (and their foundations),
// how much of it you know, and the one concept to learn next.
import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { StateGlyph } from '@/components/path/state-glyph';
import { YourLevel, usePathProgress } from '@/components/learn/progress';
import { openDoc } from '@/components/learn/actions';
import { useQueryState } from 'nuqs';
import { graph, hrefOf, listOf, nameOf, node, plural, slugOf, stepsBefore, techOf, technologies } from '@/lib/data';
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
  // The next concept: earliest in learning order that you don't know and whose prerequisites you do.
  const next = all.find(id => !knownAll.has(id) && (graph.ancestors[id] ?? []).every(a => knownAll.has(a)));

  return (
    <>
      {techsHere.length > 1 && (
        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Stack">
          <span className="text-sm text-ink-3">Stack</span>
          {[{ id: '', name: 'All' }, ...techsHere].map(t => (
            <button key={t.id || 'all'} type="button" aria-pressed={(stack ?? '') === (t.id ? slugOf(t.id) : '')} onClick={() => setStack(t.id ? slugOf(t.id) : null)}
              className="h-9 rounded-lg border border-rule-2 px-3 text-sm font-medium text-ink-2 hover:border-ink-3 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {t.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-10 grid gap-8 rounded-xl border border-rule bg-paper p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div>
          <p className="num font-display text-[3.25rem] leading-none font-semibold">
            {knownCount} <span className="text-ink-3">of {all.length}</span>
          </p>
          <p className="mt-2 text-[0.9375rem] text-ink-2">concepts on this goal you can explain</p>
          <div className="mt-4 flex flex-wrap gap-0.5" aria-hidden="true">
            {all.map(id => <span key={id} className={cn('h-2 w-3.5 rounded-[2px]', knownAll.has(id) ? 'bg-known' : 'bg-rule-2')} />)}
          </div>
        </div>
        {next ? (
          <div className="lg:border-l lg:border-rule lg:pl-8">
            <p className="text-sm text-ink-3">Your next concept</p>
            <p className="mt-1 font-display text-[2rem] leading-tight font-semibold">{nameOf(next)}</p>
            <p className="mt-1 max-w-[52ch] text-[0.9375rem] text-ink-2">{node(next)?.summary}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Link href={hrefOf(next)} className={buttonVariants({ size: 'lg' })}>Open its path</Link>
              {node(next)?.doc && (
                <a href={node(next)!.doc} target="_blank" rel="noopener" onClick={e => { e.preventDefault(); openDoc(next, node(next)!.doc!); }} className="inline-flex items-center gap-1 text-[0.9375rem] font-medium underline decoration-rule-2 underline-offset-4 hover:decoration-signal">
                  Read the doc
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <p className="font-display text-[1.75rem] leading-tight font-semibold lg:border-l lg:border-rule lg:pl-8">
            You can explain every concept on this goal in {techNames}.
          </p>
        )}
      </div>

      <div className="mt-16 grid gap-14">
        {sections.map(s => (
          <section key={s.skill} aria-labelledby={`s-${s.skill}`} className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <h2 id={`s-${s.skill}`} className="text-title leading-(--text-title--line-height)">{nameOf(s.skill)}</h2>
              <p className="mt-2 max-w-[34ch] text-[0.9375rem] text-ink-3">{node(s.skill)?.summary}</p>
            </div>
            <ul className="border-t border-rule">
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
    <li className="border-b border-rule">
      <Link href={hrefOf(id)} className="group grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 py-3">
        <StateGlyph state={known ? 'known' : 'missing'} />
        <span className="min-w-0">
          <span className="block font-display text-[1.25rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{nameOf(id)}</span>
          <YourLevel id={id} />
        </span>
        <span className="num text-right text-sm text-ink-3">
          {known ? 'Known' : stepsBefore(id) === 0 ? 'Start anywhere' : p.next ? `${p.known} of ${p.total}, next ${nameOf(p.next)}` : `${plural(p.total, 'step')}, ready`}
        </span>
      </Link>
    </li>
  );
}
