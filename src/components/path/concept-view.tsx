'use client';
// A concept page's working surface: the status, the path graph and the doc panel, wired to the known set and the keyboard.
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PathGraph } from '@/components/path/path-graph';
import { ConceptPanel } from '@/components/path/concept-panel';
import { StateGlyph } from '@/components/path/state-glyph';
import { graph, hrefOf, nameOf, node } from '@/lib/data';
import { path } from '@/lib/graph';
import { closureOf, toggleKnown, useKnown } from '@/lib/known';
import { NODE_W } from '@/lib/layout';

export function ConceptView({ target }: { target: string }) {
  const router = useRouter();
  const known = useKnown();
  const knownAll = useMemo(() => closureOf(known), [known]);
  const steps = useMemo(() => path(graph, target, known), [target, known]);
  const start = steps.find(s => s.ready && s.state === 'missing');
  const [selected, setSelected] = useState(target);
  useEffect(() => setSelected(target), [target]);

  const before = steps.filter(s => s.state !== 'target');
  const knownCount = before.filter(s => s.state === 'known').length;

  // Keyboard: arrows move between concepts, K marks known, O opens the doc, Enter makes the selection the target.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
      if (e.key === 'k' || e.key === 'K') { toggleKnown(selected); return; }
      if (e.key === 'o' || e.key === 'O') { const d = node(selected)?.doc; if (d) window.open(d, '_blank', 'noopener'); return; }
      if (e.key === 'Enter' && selected !== target && !t?.closest('a, button, summary')) { router.push(hrefOf(selected)); return; }
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (!dir) return;
      e.preventDefault();
      const order = steps.map(s => s.id);
      const i = order.indexOf(selected);
      // Left and right walk the learning order; up and down do the same, so every step is reachable from the keyboard.
      const next = order[Math.min(order.length - 1, Math.max(0, i + (dir[0] || dir[1])))];
      if (next) setSelected(next);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected, steps, target, router]);

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[minmax(62dvh,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-1">
      <section aria-labelledby="path-title" className="relative min-h-0 overflow-clip bg-paper-2">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-linear-to-b from-paper-2 from-55% to-transparent p-5 pb-10 sm:p-7 sm:pb-12">
          <h1 id="path-title" className="max-w-[22ch] text-[clamp(2rem,1.4rem+1.8vw,3rem)] leading-[0.95]">
            What to learn before {nameOf(target)}
          </h1>
          <p className="num mt-3 text-[1.0625rem] text-ink-2" aria-live="polite">
            {!before.length && <>A starting point. Nothing to learn first.</>}
            {before.length > 0 && !start && <>You have everything you need. Open the doc.</>}
            {before.length > 0 && start && (
              <>{knownCount} of {before.length} known. Start with <span className="font-semibold text-missing-ink">{nameOf(start.id)}</span>.</>
            )}
          </p>
          {before.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-0.5" aria-hidden="true" style={{ maxWidth: NODE_W * 1.4 }}>
              {before.map((s, i) => (
                <span key={s.id} className={`h-1.5 w-6 rounded-[2px] transition-colors duration-200 ${i < knownCount ? 'bg-known' : 'bg-rule-2'}`} />
              ))}
            </div>
          )}
        </div>
        <PathGraph
          target={target}
          steps={steps}
          startId={start?.id}
          selected={selected}
          onSelect={setSelected}
          onOpen={id => router.push(hrefOf(id))}
        />
        <ul aria-label="Legend" className="absolute right-4 bottom-4 z-10 hidden flex-wrap gap-x-4 gap-y-1 rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink-3 sm:flex">
          <li className="flex items-center gap-1.5"><StateGlyph state="known" className="size-3" />Known</li>
          <li className="flex items-center gap-1.5"><StateGlyph state="missing" className="size-3" />Missing</li>
          <li className="flex items-center gap-1.5 text-signal"><StateGlyph state="target" className="size-3" /><span className="text-ink-3">Target</span></li>
          <li className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-dashed border-ink-3" />AI draft</li>
          <li className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-ink-3" />Verified</li>
          <li className="flex items-center gap-1.5"><span className="w-4 border-t border-contour" />Ground: prerequisite depth</li>
        </ul>
        <ol className="sr-only" aria-label="Steps in learning order">
          {steps.map(s => (
            <li key={s.id}><button type="button" onClick={() => setSelected(s.id)}>{nameOf(s.id)}: {s.state}</button></li>
          ))}
        </ol>
      </section>
      <aside aria-label="Concept details" className="min-h-0 overflow-y-auto border-t border-rule bg-paper lg:border-t-0 lg:border-l">
        <ConceptPanel
          id={selected}
          target={target}
          known={known}
          knownAll={knownAll}
          onSelect={setSelected}
          onToggleKnown={toggleKnown}
        />
      </aside>
    </div>
  );
}
