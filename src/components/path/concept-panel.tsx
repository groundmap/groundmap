'use client';
// The doc panel: what a concept is, the one-click official doc, and the evidence for every prerequisite.
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { StateGlyph } from '@/components/path/state-glyph';
import { REPO } from '@/components/site-header';
import { edgesFrom, edgesTo, graph, hrefOf, nameOf, node, shortUrl, versionLabel } from '@/lib/data';
import type { Edge } from '@/lib/graph';
import { cn } from '@/lib/utils';

export interface ConceptPanelProps {
  id: string;
  target: string;
  known: ReadonlySet<string>;
  knownAll: ReadonlySet<string>;
  onSelect: (id: string) => void;
  onToggleKnown: (id: string) => void;
}

export function ConceptPanel({ id, target, known, knownAll, onSelect, onToggleKnown }: ConceptPanelProps) {
  const n = node(id);
  if (!n) return null;
  const isTarget = id === target;
  const isKnown = known.has(id);
  const impliedBy = !isKnown && knownAll.has(id) ? [...known].find(k => graph.ancestors[k]?.includes(id)) : undefined;
  const prereqs = edgesFrom(id, 'requires');
  const unlocks = edgesTo(id, 'requires');
  const skills = edgesFrom(id, 'implements').map(e => e.to);
  const related = (['similar', 'equivalent', 'replaces'] as const).flatMap(t => [
    ...edgesFrom(id, t).map(e => ({ e, other: e.to })),
    ...edgesTo(id, t).map(e => ({ e, other: e.from })),
  ]);
  const stateOf = (x: string): 'known' | 'missing' => (knownAll.has(x) ? 'known' : 'missing');

  return (
    <div className="flex flex-col gap-6 p-6 sm:p-7" key={id}>
      <div>
        <p className="flex flex-wrap items-center gap-3 text-sm text-ink-3">
          <span>{versionLabel(n)}</span>
          {isTarget && (
            <span className="inline-flex items-center gap-1.5 text-signal">
              <StateGlyph state="target" className="size-3.5" />
              Target
            </span>
          )}
        </p>
        <h2 className="mt-2 text-[2rem] leading-[1.02]">{n.name}</h2>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-2">{n.summary}</p>
      </div>

      <div className="grid gap-3">
        {n.doc && (
          <>
            <a href={n.doc} target="_blank" rel="noopener" className={cn(buttonVariants({ size: 'lg' }), 'justify-between')}>
              Open official doc
              <ArrowUpRight aria-hidden="true" />
            </a>
            <p className="-mt-1 truncate font-mono text-xs text-ink-3">{shortUrl(n.doc)}</p>
          </>
        )}
        {impliedBy ? (
          <Button variant="outline" size="lg" disabled aria-pressed className="justify-start border-known bg-known-wash disabled:opacity-100">
            <StateGlyph state="known" />
            Known through {nameOf(impliedBy)}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="lg"
            aria-pressed={isKnown}
            onClick={() => onToggleKnown(id)}
            className={cn('justify-start', isKnown && 'border-known bg-known-wash hover:bg-known-wash')}
          >
            <StateGlyph state={isKnown ? 'known' : 'missing'} />
            {isKnown ? 'You know this' : 'I know this'}
            <Kbd className="ml-auto">K</Kbd>
          </Button>
        )}
        {!isTarget && (
          <Link href={hrefOf(id)} className="justify-self-start text-sm text-signal underline decoration-signal-wash underline-offset-4 hover:decoration-signal">
            Show the path to {n.name}
          </Link>
        )}
      </div>

      <Section title="Before this">
        {prereqs.length ? (
          <ul className="border-t border-rule">
            {prereqs.map(e => <Row key={e.to} other={e.to} edge={e} note={stateOf(e.to) === 'known' ? 'Known' : 'Missing'} state={stateOf(e.to)} onSelect={onSelect} />)}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">Nothing in the map yet. This is a starting point.</p>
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
        <Section title="Universal skill">
          {skills.map(s => {
            const goals = edgesFrom(s, 'part_of').map(e => nameOf(e.to));
            return (
              <div key={s}>
                <p className="font-display text-[1.375rem] leading-tight font-semibold">{nameOf(s)}</p>
                <p className="mt-1 text-sm text-ink-3">
                  {goals.length ? `Part of ${goals.join(', ')}. ` : ''}The same idea exists in every language.
                </p>
              </div>
            );
          })}
        </Section>
      )}

      {related.length > 0 && (
        <Section title="Related">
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

function Row({ other, edge, note, state, onSelect }: { other: string; edge: Edge; note?: string; state: 'known' | 'missing'; onSelect: (id: string) => void }) {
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
      {edge.evidence && (
        <details className="group/ev pb-3 pl-7">
          <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-2 rounded text-sm text-ink-3 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className={cn(
              'inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-xs font-medium',
              edge.status === 'verified' ? 'border-known text-known-ink' : 'border-dashed border-rule-2 bg-paper-2 text-ink-2',
            )}>
              {edge.status === 'verified' ? 'Verified' : 'AI draft'}
            </span>
            Why this order?
          </summary>
          <blockquote className="mt-2 rounded-md border border-rule bg-paper-2 px-4 py-3 text-sm leading-relaxed text-ink-2 italic">
            “{edge.evidence.quote}”
            <footer className="mt-2 font-mono text-xs not-italic">
              <a href={edge.evidence.url} target="_blank" rel="noopener" className="text-ink-3 hover:text-signal">{shortUrl(edge.evidence.url)}</a>
            </footer>
          </blockquote>
        </details>
      )}
    </li>
  );
}
