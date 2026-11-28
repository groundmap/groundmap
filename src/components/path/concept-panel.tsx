'use client';
// The panel explains one step: what it is, why you need it, the doc, how well you know it,
// and the source for every step before it, opening the doc on the exact sentence.
import Link from 'next/link';
import { ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { LevelPicker } from '@/components/learn/level-picker';
import { changeLevel, openDoc } from '@/components/learn/actions';
import { StateGlyph } from '@/components/path/state-glyph';
import { ImproveThis } from '@/components/improve-this';
import { edgesFrom, edgesTo, goalHref, graph, hrefOf, implementationsOf, nameOf, node, readable, readHref, shortUrl, skillHref, techHref, techOf, versionLabel } from '@/lib/data';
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

const RELATION: Record<string, string> = { similar: 'Similar', equivalent: 'Same idea', replaces: 'Replaces' };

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
    ...edgesFrom(id, t).map(e => ({ e, other: e.to, note: RELATION[t] })),
    ...edgesTo(id, t).map(e => ({ e, other: e.from, note: t === 'replaces' ? 'Replaced by' : RELATION[t] })),
  ]);
  const stateOf = (x: string): 'known' | 'missing' => (knownAll.has(x) ? 'known' : 'missing');
  const tech = techOf(id);

  return (
    <div className="flex flex-col gap-7 p-5 sm:p-6" key={id}>
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
          {tech ? <Link href={techHref(tech.id)} className="link text-ink-3">{versionLabel(n)}</Link> : <span>{versionLabel(n)}</span>}
          {isTarget && <Tag tone="target">You picked this</Tag>}
        </div>
        <h2 className="mt-2 text-[1.625rem] leading-tight tracking-[-0.02em]">{n.name}</h2>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{n.summary}</p>
      </div>

      {needs.length > 0 && (
        <section aria-labelledby="why-here" className="rounded-lg border border-learn/40 bg-learn-soft p-4">
          <h3 id="why-here" className="text-sm font-medium text-learn-ink">Why you need it</h3>
          <ul className="mt-2 grid gap-2">
            {needs.map(e => (
              <li key={e.from} className="text-[0.9375rem] leading-snug text-ink">
                <span className="font-medium">For {nameOf(e.from)}: </span>{e.why}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4">
        {n.doc && (
          <div className="grid gap-1.5">
            {readable(id) ? (
              <Link href={readHref(id, target)} className={cn(buttonVariants({ variant: 'outline' }), 'w-full justify-start')}>
                <BookOpen aria-hidden="true" />
                Read it here
              </Link>
            ) : (
              <Button variant="outline" onClick={() => openDoc(id, n.doc!)} className="w-full justify-start">
                <ArrowUpRight aria-hidden="true" />
                Read the official doc
              </Button>
            )}
            <p className="flex min-w-0 flex-wrap items-center gap-x-3 text-[0.8125rem] text-ink-3">
              <span className="truncate font-mono">{shortUrl(n.doc)}</span>
              {readable(id) && (
                <button type="button" onClick={() => openDoc(id, n.doc!)} className="link font-medium">Open the original</button>
              )}
            </p>
          </div>
        )}
        <div className="grid gap-2">
          <p className="text-sm font-medium text-ink-2">How well do you know it?</p>
          <LevelPicker label={`How well do you know ${n.name}?`} value={level} onChange={l => changeLevel(id, l)} disabled={readOnly} />
          {impliedBy && <p className="text-sm text-ink-3">Counted as known, because you know {nameOf(impliedBy)}, which builds on it.</p>}
        </div>
        {!isTarget && (
          <Link href={hrefOf(id)} className="link justify-self-start text-sm font-medium">See what comes before {n.name}</Link>
        )}
      </div>

      <Section title="Learn first">
        {prereqs.length ? (
          <ul className="border-t border-rule">
            {prereqs.map(e => <Row key={e.to} other={e.to} edge={e} note={stateOf(e.to) === 'known' ? 'Known' : 'To learn'} state={stateOf(e.to)} onSelect={onSelect} showWhy />)}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">Nothing. This is a starting point.</p>
        )}
      </Section>

      {unlocks.length > 0 && (
        <Section title="Leads to">
          <ul className="border-t border-rule">
            {unlocks.map(e => <Row key={e.from} other={e.from} edge={e} state={stateOf(e.from)} onSelect={onSelect} />)}
          </ul>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skill">
          <div className="grid gap-3">
            {skills.map(s => {
              const goals = edgesFrom(s, 'part_of').map(e => e.to).filter(g => node(g)?.type === 'goal');
              const elsewhere = implementationsOf(s).filter(g => g.tech.id !== tech?.id);
              return (
                <div key={s}>
                  <Link href={skillHref(s)} className="link text-base font-medium">{nameOf(s)}</Link>
                  {elsewhere.map(g => (
                    <p key={g.tech.id} className="mt-1 text-sm text-ink-2">
                      In {g.tech.name}: {g.concepts.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link href={hrefOf(c.id)} className="link">{c.name}</Link></span>)}
                    </p>
                  ))}
                  {goals.length > 0 && (
                    <p className="mt-1 text-sm text-ink-3">
                      Part of {goals.map((g, i) => <span key={g}>{i > 0 && ', '}<Link href={goalHref(g)} className="link">{nameOf(g)}</Link></span>)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section title="Often confused with">
          <ul className="border-t border-rule">
            {related.map(({ e, other, note }) => <Row key={other} other={other} edge={e} note={note} state={stateOf(other)} onSelect={onSelect} />)}
          </ul>
        </Section>
      )}

      <ImproveThis id={id} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-medium text-ink-2">{title}</h3>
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
        className="group flex min-h-11 w-full items-center gap-3 rounded-sm text-left text-[0.9375rem] font-medium transition-colors hover:text-ink active:text-ink-2"
      >
        <StateGlyph state={state} />
        <span className="group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(other)}</span>
        {note && <span className="ml-auto text-sm font-normal text-ink-3">{note}</span>}
      </button>
      {showWhy && edge.why && <p className="-mt-1 pb-2 pl-7 text-sm leading-snug text-ink-2">{edge.why}</p>}
      {edge.evidence && (
        <details className="group/src pb-3 pl-7">
          <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-2 rounded-sm text-sm text-ink-3 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
            {edge.status === 'verified'
              ? <Tag tone="known">{edge.reviewer ? `Checked by @${edge.reviewer}` : 'Checked'}</Tag>
              : <Tag tone="draft">Not yet checked</Tag>}
            Source
            <ChevronDown className="size-3.5 transition-transform duration-[var(--dur-micro)] group-open/src:rotate-180" aria-hidden="true" />
          </summary>
          <blockquote className="mt-2 border-l-2 border-rule-2 py-0.5 pl-3 text-sm leading-relaxed text-ink-2">
            “{edge.evidence.quote}”
            <footer className="mt-2">
              <a
                href={textFragmentUrl(edge.evidence.url, edge.evidence.quote)}
                target="_blank"
                rel="noopener"
                className="link inline-flex items-center gap-1 text-[0.8125rem] font-medium"
              >
                Open the quote on {shortUrl(edge.evidence.url).split('/')[0]}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </footer>
          </blockquote>
        </details>
      )}
    </li>
  );
}
