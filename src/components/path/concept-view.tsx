'use client';
// A concept page's working surface. Map orients, Route gets you there, the panel explains one step.
// The loop it runs: take the next step, read it, come back, say how it went, move up.
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowUpRight, Link2, Map as MapIcon, ListOrdered } from 'lucide-react';
import { PathGraph } from '@/components/path/path-graph';
import { ConceptPanel } from '@/components/path/concept-panel';
import { StateGlyph } from '@/components/path/state-glyph';
import { RouteView } from '@/components/learn/route-view';
import { Calibration } from '@/components/learn/calibration';
import { changeLevel, openDoc, toggleKnownWithUndo } from '@/components/learn/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { checkQuestion } from '@/components/learn/return-prompt';
import { edgesTo, goalHref, goalsOf, graph, hrefOf, nameOf, node, readable, readHref, shortUrl, skillsOf } from '@/lib/data';
import { path } from '@/lib/graph';
import { decodeKnown, encodeKnown, KNOWN_AT, type Level } from '@/lib/learn';
import { closureOf, recordVisit, useKnown, useLevels } from '@/lib/known';
import { cn } from '@/lib/utils';

const VIEWS = ['map', 'route'] as const;

export function ConceptView({ target }: { target: string }) {
  const router = useRouter();
  const levels = useLevels();
  const mine = useKnown();
  const [view, setView] = useQueryState('view', parseAsStringLiteral(VIEWS));
  const [sharedParam, setShared] = useQueryState('known');
  const shared = useMemo(() => (sharedParam ? new Set(decodeKnown(sharedParam)) : null), [sharedParam]);
  const known = shared ?? mine;
  const knownAll = useMemo(() => closureOf(known), [known]);
  const steps = useMemo(() => path(graph, target, known), [target, known]);
  const start = steps.find(s => s.ready && s.state === 'missing');
  const [selected, setSelected] = useState(target);
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => setSelected(target), [target]);
  useEffect(() => { recordVisit(target); }, [target]);
  // Phones start on the Route; wide screens on the Map. The URL wins when it says.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)');
    const on = () => setWide(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // Until the screen size is known, render neither view, so phones never flash the Map.
  const activeView = view ?? (wide === null ? null : wide ? 'map' : 'route');

  const before = steps.filter(s => s.state !== 'target');
  const knownCount = before.filter(s => s.state === 'known').length;
  const targetNode = node(target)!;
  const summits = edgesTo(target, 'requires').map(e => e.from);
  // Where the learner stands on this climb decides the heading and the one primary action.
  const stage: 'shared' | 'reached' | 'foundation' | 'ready' | 'climbing' =
    shared ? 'shared'
    : (levels[target] ?? 0) >= KNOWN_AT ? 'reached'
    : !before.length ? 'foundation'
    : !start ? 'ready'
    : 'climbing';
  const next = stage === 'climbing' && start ? node(start.id) : undefined;
  const nextLevel = next ? (levels[next.id] ?? 0) : 0;
  const goalOfTarget = skillsOf(target).flatMap(s => goalsOf(s.id))[0];
  const nextSummit = summits.find(id => (graph.ancestors[id] ?? []).every(a => a === target || knownAll.has(a))) ?? summits[0];
  const title = {
    shared: `Shared progress: ${knownCount} of ${before.length} known before ${targetNode.name}`,
    reached: `You’ve reached ${targetNode.name}`,
    foundation: `Start here: ${targetNode.name}`,
    ready: `You’re ready for ${targetNode.name}`,
    climbing: `What to learn before ${targetNode.name}`,
  }[stage];

  // Keyboard: arrows walk the learning order, K toggles known, 1 to 4 set a level, O opens the doc, Enter makes the step the target.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, [contenteditable="true"], [role="dialog"], [role="radiogroup"]')) return;
      if (shared) return;
      if (e.key === 'k' || e.key === 'K') { toggleKnownWithUndo(selected); return; }
      if (['1', '2', '3', '4'].includes(e.key)) { changeLevel(selected, (Number(e.key) - 1) as Level); return; }
      if (e.key === 'o' || e.key === 'O') { const d = node(selected)?.doc; if (d) openDoc(selected, d); return; }
      if (e.key === 'Enter' && selected !== target && !t?.closest('a, button, summary')) { router.push(hrefOf(selected)); return; }
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const order = steps.map(s => s.id);
      const i = Math.min(order.length - 1, Math.max(0, order.indexOf(selected) + step));
      setSelected(order[i]);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected, steps, target, router, shared]);

  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('known', encodeKnown(mine));
    try { await navigator.clipboard.writeText(url.toString()); toast('Link to your progress copied'); }
    catch { toast('Copy failed. The link is in the address bar.'); router.replace(url.pathname + url.search); }
  };

  return (
    <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_420px]">
      <Calibration />
      <section aria-labelledby="path-title" className="relative flex min-h-[86dvh] flex-col overflow-clip bg-paper-2 lg:min-h-0">
        {shared && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper-3 px-5 py-2.5 text-[0.9375rem] sm:px-7">
            <span>You are looking at someone else’s progress. Nothing here changes yours.</span>
            <Button variant="outline" size="sm" onClick={() => setShared(null)}>Use my own</Button>
          </div>
        )}
        <header className="relative z-10 bg-linear-to-b from-paper-2 from-70% to-transparent px-5 pt-5 pb-6 sm:px-7 sm:pt-7">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <h1 id="path-title" className="max-w-[24ch] text-[clamp(1.875rem,1.4rem+1.6vw,2.75rem)] leading-[0.98]">
                {title}
              </h1>
              <p className="num mt-2.5 text-[1.0625rem] text-ink-2" aria-live="polite">
                {stage === 'foundation' && 'A foundation: nothing to learn first. Read it, then climb.'}
                {stage === 'climbing' && start && <>{knownCount} of {before.length} known. Next: <span className="font-semibold text-missing-ink">{nameOf(start.id)}</span>.</>}
                {stage === 'ready' && `All ${before.length} prerequisites known. Time for the real thing.`}
                {stage === 'reached' && (summits.length ? 'You can explain it. The ground above is open.' : 'You can explain it. This is a summit of the map so far.')}
                {stage === 'shared' && 'Their known concepts are green. Open your own to compare.'}
              </p>
              {before.length > 0 && (
                <div className="mt-3 flex max-w-80 gap-0.5" aria-hidden="true">
                  {before.map(s => {
                    const l = levels[s.id] ?? 0;
                    return <span key={s.id} className={cn('h-1.5 flex-1 rounded-[2px] transition-colors duration-200', s.state === 'known' ? 'bg-known' : l === 1 ? 'bg-known/40' : 'bg-rule-2')} />;
                  })}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Path view">
              <div className="inline-flex rounded-lg border border-rule-2 bg-paper p-0.5">
                {VIEWS.map(v => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={activeView === v}
                    onClick={() => setView(v)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-ink-3 transition-[background-color,color] duration-150 hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
                  >
                    {v === 'map' ? <MapIcon className="size-4" aria-hidden="true" /> : <ListOrdered className="size-4" aria-hidden="true" />}
                    {v === 'map' ? 'Map' : 'Route'}
                  </button>
                ))}
              </div>
              {!shared && (
                <Button variant="ghost" size="sm" onClick={share} aria-label="Copy a link to your progress on this path">
                  <Link2 aria-hidden="true" />
                  Share
                </Button>
              )}
            </div>
          </div>
          {/* The page's one primary action: the next step, never the doc you are not ready for. */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {next?.doc && (
              <Button size="lg" onClick={() => (readable(next.id) ? router.push(readHref(next.id, target)) : openDoc(next.id, next.doc!))}>
                {nextLevel === 1 ? `Back to ${next.name}` : `Start with ${next.name}`}
                <ArrowUpRight aria-hidden="true" />
              </Button>
            )}
            {stage === 'reached' && (nextSummit ? (
              <Link href={hrefOf(nextSummit)} className={buttonVariants({ size: 'lg' })}>Climb to {nameOf(nextSummit)}</Link>
            ) : (
              <Link href={goalOfTarget ? goalHref(goalOfTarget) : '/goals'} className={buttonVariants({ size: 'lg' })}>{goalOfTarget ? `Back to ${nameOf(goalOfTarget)}` : 'Pick your next goal'}</Link>
            ))}
            {stage === 'shared' && <Button variant="outline" onClick={() => setShared(null)}>Compare with mine</Button>}
            {(stage === 'ready' || stage === 'foundation') && targetNode.doc && (
              <Button size="lg" onClick={() => openDoc(target, targetNode.doc!)}>
                Read the {targetNode.name} doc
                <ArrowUpRight aria-hidden="true" />
              </Button>
            )}
            {next?.doc && nextLevel !== 1 && <span className="text-sm text-ink-3">{readable(next.id) ? 'Opens the official section in the reader, with what comes before it.' : `Opens ${shortUrl(next.doc)}. Come back and say how it went.`}</span>}
            {next && nextLevel === 1 && checkQuestion(next.id) && (
              <span className="max-w-[60ch] text-sm text-ink-2"><span className="font-semibold">Check yourself. </span>{checkQuestion(next.id)}</span>
            )}
            {(stage === 'ready' || stage === 'foundation') && summits.length > 0 && (
              <span className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
                Then climb to
                {summits.map(id => (
                  <a key={id} href={hrefOf(id)} className="rounded-md border border-rule-2 bg-paper px-2 py-1 font-medium text-ink hover:border-ink-3">{nameOf(id)}</a>
                ))}
              </span>
            )}
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'map' ? (
              <motion.div key="map" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                <PathGraph target={target} steps={steps} startId={start?.id} selected={selected} onSelect={setSelected} onOpen={id => router.push(hrefOf(id))} />
                <ul aria-label="Legend" className="absolute right-4 bottom-4 z-10 hidden flex-wrap gap-x-4 gap-y-1 rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink-3 sm:flex">
                  <li className="flex items-center gap-1.5"><StateGlyph state="known" className="size-3" />Known</li>
                  <li className="flex items-center gap-1.5"><StateGlyph state="missing" className="size-3" />Missing</li>
                  <li className="flex items-center gap-1.5 text-signal"><StateGlyph state="target" className="size-3" /><span className="text-ink-3">Target</span></li>
                  <li className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-dashed border-ink-3" />AI draft</li>
                  <li className="flex items-center gap-1.5"><span className="w-4 border-t border-contour" />Ground: prerequisite depth</li>
                </ul>
              </motion.div>
            ) : (
              <motion.div key="route" className="lg:absolute lg:inset-0 lg:overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                <RouteView target={target} steps={steps} startId={start?.id} levels={shared ? {} : levels} knownAll={knownAll} selected={selected} onSelect={setSelected} readOnly={!!shared} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      <aside aria-label="Concept details" className="border-t border-rule bg-paper lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
        <ConceptPanel id={selected} target={target} steps={steps} levels={shared ? {} : levels} knownAll={knownAll} onSelect={setSelected} readOnly={!!shared} />
      </aside>
    </div>
  );
}
