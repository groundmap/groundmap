'use client';
// The Reader: official doc sections in one calm layout, with what comes first beside them.
// Concepts linked in the text open as stacked panes to the right, so you never lose your place.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs';
import { ArrowLeft, ArrowUpRight, X } from 'lucide-react';
import { LevelPicker } from '@/components/learn/level-picker';
import { changeLevel } from '@/components/learn/actions';
import { StateGlyph } from '@/components/path/state-glyph';
import { Button } from '@/components/ui/button';
import { ImproveThis } from '@/components/improve-this';
import { edgesFrom, hrefOf, nameOf, node, readable, shortUrl, versionLabel } from '@/lib/data';
import type { Level } from '@/lib/learn';
import { closureOf, recordVisit, useKnown, useLevels } from '@/lib/known';
import { setNote, useNotes } from '@/lib/notes';

export interface Section { id: string; url: string; page: string; license: string; holder: string; syncedAt: string; words: number; html: string }

const cache = new Map<string, Section>();
async function loadSection(id: string): Promise<Section | null> {
  if (cache.has(id)) return cache.get(id)!;
  const res = await fetch(`/content/${id}.json`);
  if (!res.ok) return null;
  const s = (await res.json()) as Section;
  cache.set(id, s);
  return s;
}

export function ReaderView({ first }: { first: Section }) {
  cache.set(first.id, first);
  const [stack, setStack] = useQueryState('also', parseAsArrayOf(parseAsString).withDefault([]));
  const [forTarget] = useQueryState('for');
  const panes = [first.id, ...stack.filter(id => readable(id) && id !== first.id)];
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => { recordVisit(forTarget && node(forTarget) ? forTarget : first.id); }, [first.id, forTarget]);
  // A new pane slides into view; Escape closes the last one.
  useEffect(() => { scroller.current?.scrollTo({ left: scroller.current.scrollWidth, behavior: 'smooth' }); }, [panes.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && stack.length && !(e.target as HTMLElement).closest('textarea, input')) setStack(stack.slice(0, -1)); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [stack, setStack]);

  /** Opens `id` to the right of pane `from`, closing anything that was beyond it. */
  const open = (from: number, id: string) => {
    if (!readable(id)) { window.location.href = hrefOf(id); return; }
    const kept = panes.slice(1, from + 1);
    setStack(kept.includes(id) ? kept : [...kept, id]);
  };

  return (
    <div ref={scroller} className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto bg-paper-2">
      {panes.map((id, i) => (
        <Pane
          key={id}
          id={id}
          index={i}
          forTarget={i === 0 && forTarget && node(forTarget) ? forTarget : undefined}
          onOpen={target => open(i, target)}
          onClose={i > 0 ? () => setStack(panes.slice(1, i)) : undefined}
        />
      ))}
    </div>
  );
}

function Pane({ id, index, forTarget, onOpen, onClose }: { id: string; index: number; forTarget?: string; onOpen: (id: string) => void; onClose?: () => void }) {
  const [section, setSection] = useState<Section | null>(cache.get(id) ?? null);
  const [failed, setFailed] = useState(false);
  const levels = useLevels();
  const known = useKnown();
  const knownAll = closureOf(known);
  const notes = useNotes();
  const n = node(id)!;
  const prereqs = edgesFrom(id, 'requires');

  useEffect(() => {
    if (section) return;
    loadSection(id).then(s => (s ? setSection(s) : setFailed(true)), () => setFailed(true));
  }, [id, section]);

  return (
    <article
      aria-labelledby={`pane-${index}`}
      className="relative flex w-[min(760px,100vw)] shrink-0 lg:w-[min(760px,50vw)] snap-start flex-col overflow-y-auto border-r border-rule bg-paper"
    >
      <header className="sticky top-0 z-10 border-b border-rule bg-paper px-5 py-4 sm:px-8">
        {forTarget && (
          <Link href={hrefOf(forTarget)} className="mb-2 inline-flex items-center gap-1.5 rounded-sm text-sm text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to {nameOf(forTarget)}
          </Link>
        )}
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 id={`pane-${index}`} className="text-[clamp(1.625rem,1.3rem+1vw,2.125rem)] leading-tight tracking-[-0.025em]">{n.name}</h1>
            <p className="mt-1 truncate text-sm text-ink-3">{versionLabel(n)}{section ? `, from ${section.page}` : ''}</p>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={`Close ${n.name}`}><X /></Button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 px-5 py-7 sm:px-8">
        {prereqs.length > 0 && (
          <section aria-labelledby={`first-${index}`} className="rounded-lg border border-rule bg-paper-2 p-4">
            <h2 id={`first-${index}`} className="text-sm font-medium text-ink-2">Learn first</h2>
            <ul className="mt-2 grid gap-2.5">
              {prereqs.map(e => (
                <li key={e.to}>
                  <button type="button" onClick={() => onOpen(e.to)} className="group flex items-center gap-2 rounded-sm text-left font-medium">
                    <StateGlyph state={knownAll.has(e.to) ? 'known' : 'missing'} />
                    <span className="underline decoration-rule-2 underline-offset-4 transition-colors group-hover:decoration-target">{nameOf(e.to)}</span>
                  </button>
                  {e.why && <p className="mt-0.5 pl-6 text-sm leading-snug text-ink-2">{e.why}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {section ? (
          <div
            className="doc-prose"
            // Sanitized at ingest to a strict allowlist (src/lib/ingest.ts): no scripts, styles, images or event handlers.
            dangerouslySetInnerHTML={{ __html: section.html }}
            onClick={e => {
              const a = (e.target as HTMLElement).closest('a[data-concept]') as HTMLAnchorElement | null;
              if (!a) return;
              e.preventDefault();
              onOpen(a.dataset.concept!);
            }}
          />
        ) : failed ? (
          <p role="alert" className="text-ink-2">This section could not be loaded here. <a className="link" href={n.doc}>Read it on the official site</a>.</p>
        ) : (
          <div className="grid gap-3" aria-busy="true" aria-label="Loading the section">{[0, 1, 2, 3].map(i => <div key={i} className="h-4 animate-pulse rounded bg-paper-3" />)}</div>
        )}

        <section aria-label="Your progress" className="grid gap-5 border-t border-rule pt-6">
          <div className="grid gap-2">
            <p className="text-sm font-medium text-ink-2">How well do you know it?</p>
            <LevelPicker label={`How well do you know ${n.name}?`} value={(levels[id] ?? 0) as Level} onChange={l => changeLevel(id, l)} />
          </div>
          <label className="grid gap-2">
            <span className="text-sm font-medium text-ink-2">Your notes</span>
            <textarea
              value={notes[id] ?? ''}
              onChange={e => setNote(id, e.target.value)}
              rows={3}
              placeholder="What clicked, what to come back to"
              className="w-full resize-y rounded-md border border-rule-2 bg-paper px-3 py-2 text-base text-ink transition-[border-color] duration-[var(--dur-micro)] placeholder:text-ink-3 hover:border-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <span className="text-[0.8125rem] text-ink-3">Saved on this device only.</span>
          </label>
        </section>

        <ImproveThis id={id} />

        {section && (
          <footer className="border-t border-rule pt-4 text-sm text-ink-3">
            <p>
              From {section.page}, © {section.holder}, {section.license}. Synced {section.syncedAt}. Shown with credit; the original is the source of truth.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              <a href={section.url} target="_blank" rel="noopener" className="link inline-flex items-center gap-1 font-medium">
                Open the original on {shortUrl(section.url).split('/')[0]}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
              <Link href={hrefOf(id)} className="link font-medium">See what comes before it</Link>
            </div>
          </footer>
        )}
      </div>
    </article>
  );
}
