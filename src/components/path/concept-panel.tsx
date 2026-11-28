'use client';
// The panel explains one step: what it is, why this path needs it, the doc, how well you know it,
// and the evidence for every prerequisite, opening the doc on the exact sentence.
import Link from 'next/link';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { LevelPicker } from '@/components/learn/level-picker';
import { changeLevel, openDoc } from '@/components/learn/actions';
import { StateGlyph } from '@/components/path/state-glyph';
import { REPO } from '@/components/site-header';
import { edgesFrom, edgesTo, graph, hrefOf, implementationsOf, nameOf, node, readable, readHref, shortUrl, skillHref, techHref, techOf, versionLabel } from '@/lib/data';
import type { Edge, PathStep } from '@/lib/graph';
import { textFragmentUrl, type Level, type Levels } from '@/lib/learn';
import { cn } from '@/lib/utils';

export interface ConceptPanelProps {
  id: string;
  target: string;
  steps: PathStep[];
  levels: Levels;
  knownAll: ReadonlySet<string>;
  onSelect: (id: string) => void;
  readOnly?: boolean;
}

export function ConceptPanel({ id, target, steps, levels, knownAll, onSelect, readOnly }: ConceptPanelProps) {
  const n = node(id);
  if (!n) return null;
  const isTarget = id === target;
  const level = (levels[id] ?? 0) as Level;
  const knownSet = new Set(Object.entries(levels).filter(([, l]) => l >= 2).map(([k]) => k));
  const impliedBy = level < 2 && knownAll.has(id) ? [...knownSet].find(k => graph.ancestors[k]?.includes(id)) : undefined;
  const inPath = new Set(steps.map(s => s.id));
  const needs = edgesTo(id, 'requires').filter(e => inPath.has(e.from) && e.why);
  const prereqs = edgesFrom(id, 'requires');
  const unlocks = edgesTo(id, 'requires');
  const skills = edgesFrom(id, 'implements').map(e => e.to);
  const related = (['similar', 'equivalent', 'replaces'] as const).flatMap(t => [
    ...edgesFrom(id, t).map(e => ({ e, other: e.to })),
    ...edgesTo(id, t).map(e => ({ e, other: e.from })),
  ]);
  const stateOf = (x: string): 'known' | 'missing' => (knownAll.has(x) ? 'known' : 'missing');

  return (
    <div className="flex flex-col gap-7 p-6 sm:p-7" key={id}>
      <div>
        <p className="flex flex-wrap items-center gap-3 text-sm text-ink-3">
          {techOf(id) ? <Link href={techHref(techOf(id)!.id)} className="underline decoration-rule-2 underline-offset-4 hover:text-ink hover:decoration-signal">{versionLabel(n)}</Link> : <span>{versionLabel(n)}</span>}
          {isTarget && (
            <span className="inline-flex items-center gap-1.5 text-signal">
              <StateGlyph state="target" className="size-3.5" />
              Your summit
            </span>
          )}
        </p>
        <h2 className="mt-2 text-[2rem] leading-[1.02]">{n.name}</h2>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-2">{n.summary}</p>
      </div>

      {needs.length > 0 && (
        <section aria-labelledby="why-here" className="rounded-xl border border-missing bg-missing-wash p-4">
          <h3 id="why-here" className="font-sans text-sm font-semibold tracking-normal text-missing-ink">Why this path needs it</h3>
          <ul className="mt-2 grid gap-2">
            {needs.map(e => (
              <li key={e.from} className="text-[0.9375rem] leading-snug text-ink">
                <span className="font-semibold">For {nameOf(e.from)}: </span>{e.why}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3">
        {n.doc && (
          <>
            {readable(id) ? (
              <Link href={readHref(id, target)} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'justify-between')}>
                Read it here, with what comes first
                <BookOpen aria-hidden="true" />
              </Link>
            ) : (
              <Button variant="outline" size="lg" onClick={() => openDoc(id, n.doc!)} className="justify-between">
                Read the official doc
                <ArrowUpRight aria-hidden="true" />
              </Button>
            )}
            <p className="-mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
              <span className="truncate font-mono">{shortUrl(n.doc)}</span>
              {readable(id) && (
                <button type="button" onClick={() => openDoc(id, n.doc!)} className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">Open the original</button>
              )}
            </p>
          </>
        )}
        <div className="grid gap-2">
          <p className="text-sm font-medium text-ink-2" id={`level-${id}`}>How well do you know it?</p>
          <LevelPicker label={`How well do you know ${n.name}?`} value={level} onChange={l => changeLevel(id, l)} disabled={readOnly} />
          {impliedBy && <p className="text-sm text-ink-3">Counted as known because you know {nameOf(impliedBy)}, which builds on it.</p>}
        </div>
        {!isTarget && (
          <Link href={hrefOf(id)} className="justify-self-start text-sm text-signal underline decoration-signal-wash underline-offset-4 hover:decoration-signal">
            Make {n.name} the summit
          </Link>
        )}
      </div>

      <Section title="Before this">
        {prereqs.length ? (
          <ul className="border-t border-rule">
            {prereqs.map(e => <Row key={e.to} other={e.to} edge={e} note={stateOf(e.to) === 'known' ? 'Known' : 'Missing'} state={stateOf(e.to)} onSelect={onSelect} showWhy />)}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">Nothing in the map yet. This is a starting point.</p>
        )}
      </Section>

      {unlocks.length > 0 && (
        <Section title="Unlocks">
          <ul className="border-t border-rule">
            {unlocks.map(e => <Row key={e.from} other={e.from} edge={e} state={stateOf(e.from)} onSelect={onSelect} />)}
          </ul>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Universal skill">
          {skills.map(s => {
            const goals = edgesFrom(s, 'part_of').map(e => e.to);
            return (
              <div key={s}>
                <Link href={skillHref(s)} className="font-display text-[1.375rem] leading-tight font-semibold hover:underline hover:decoration-signal hover:underline-offset-4">{nameOf(s)}</Link>
                {implementationsOf(s).filter(g => g.tech.id !== techOf(id)?.id).map(g => (
                  <p key={g.tech.id} className="mt-1 text-sm text-ink-2">
                    In {g.tech.name}: {g.concepts.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link href={hrefOf(c.id)} className="font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">{c.name}</Link></span>)}
                  </p>
                ))}
                <p className="mt-1 text-sm text-ink-3">
                  The same idea exists in every language.{' '}
                  {goals.map(g => (
                    <Link key={g} href={`/goals/${g.split('/')[1]}`} className="text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal">
                      Part of {nameOf(g)}
                    </Link>
                  ))}
                </p>
              </div>
            );
          })}
        </Section>
      )}

      {related.length > 0 && (
        <Section title="Often confused with">
          <ul className="border-t border-rule">
            {related.map(({ e, other }) => <Row key={other} other={other} edge={e} note={e.type} state={stateOf(other)} onSelect={onSelect} />)}
          </ul>
        </Section>
      )}

      <a
        href={`${REPO}/issues/new?template=wrong-prerequisite.yml&concept=${encodeURIComponent(id)}`}
        className="text-sm text-ink-3 underline decoration-rule-2 underline-offset-4 hover:text-ink"
      >
        Is a prerequisite wrong or missing? Report it
      </a>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 font-sans text-sm font-medium tracking-normal text-ink-3">{title}</h3>
      {children}
    </section>
  );
}

function Row({ other, edge, note, state, onSelect, showWhy }: {
  other: string; edge: Edge; note?: string; state: 'known' | 'missing'; onSelect: (id: string) => void; showWhy?: boolean;
}) {
  return (
    <li className="border-b border-rule">
      <button
        type="button"
        onClick={() => onSelect(other)}
        className="group flex min-h-11 w-full items-center gap-3 text-left text-base font-medium hover:text-ink active:text-ink-2"
      >
        <StateGlyph state={state} />
        <span className="group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{nameOf(other)}</span>
        {note && <span className="ml-auto text-sm font-normal text-ink-3">{note}</span>}
      </button>
      {showWhy && edge.why && <p className="-mt-1 pb-2 pl-7 text-sm leading-snug text-ink-2">{edge.why}</p>}
      {edge.evidence && (
        <details className="pb-3 pl-7">
          <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-2 rounded text-sm text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-xs font-medium',
              edge.status === 'verified' ? 'border-known text-known-ink' : 'border-dashed border-rule-2 bg-paper-2 text-ink-2',
            )}>
              {edge.status === 'verified' ? 'Verified' : 'AI draft'}
            </span>
            The source
          </summary>
          <blockquote className="mt-2 rounded-md border border-rule bg-paper-2 px-4 py-3 text-sm leading-relaxed text-ink-2 italic">
            “{edge.evidence.quote}”
            <footer className="mt-2 not-italic">
              <a
                href={textFragmentUrl(edge.evidence.url, edge.evidence.quote)}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:text-signal"
              >
                Open it highlighted on {shortUrl(edge.evidence.url).split('/')[0]}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </footer>
          </blockquote>
        </details>
      )}
    </li>
  );
}
