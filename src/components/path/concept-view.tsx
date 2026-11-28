'use client';
// A concept page's working surface. The map shows the whole order, the list works through it, the panel explains one step.
// The loop it runs: take the next step, read it, come back, say how it went, move on.
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowUpRight, BookOpen, ChevronRight, Link2, ListOrdered, Workflow } from 'lucide-react';
import { PathGraph } from '@/components/path/path-graph';
import { ConceptPanel } from '@/components/path/concept-panel';
import { StateGlyph } from '@/components/path/state-glyph';
import { RouteView } from '@/components/learn/route-view';
import { Calibration } from '@/components/learn/calibration';
import { changeLevel, openDoc, toggleKnownWithUndo } from '@/components/learn/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { checkQuestion } from '@/components/learn/return-prompt';
import { edgesTo, goalHref, goalsOf, graph, hrefOf, nameOf, node, plural, readable, readHref, shortUrl, skillHref, skillsOf, techHref, techOf } from '@/lib/data';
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
  // Phones start on the list; wide screens on the map. The URL wins when it says.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)');
    const on = () => setWide(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // Until the screen size is known, render neither view, so phones never flash the map.
  const activeView = view ?? (wide === null ? null : wide ? 'map' : 'route');

  const before = steps.filter(s => s.state !== 'target');
  const knownCount = before.filter(s => s.state === 'known').length;
  const targetNode = node(target)!;
  const tech = techOf(target);
  const skill = skillsOf(target)[0];
  const builtOn = edgesTo(target, 'requires').map(e => e.from);
  // Where the learner stands decides the status line and the one primary action.
  const stage: 'shared' | 'reached' | 'foundation' | 'ready' | 'climbing' =
    shared ? 'shared'
    : (levels[target] ?? 0) >= KNOWN_AT ? 'reached'
    : !before.length ? 'foundation'
    : !start ? 'ready'
    : 'climbing';
  const next = stage === 'climbing' && start ? node(start.id) : undefined;
  const nextLevel = next ? (levels[next.id] ?? 0) : 0;
  const goalOfTarget = skillsOf(target).flatMap(s => goalsOf(s.id))[0];
  const nextUp = builtOn.find(id => (graph.ancestors[id] ?? []).every(a => a === target || knownAll.has(a))) ?? builtOn[0];

  // Keyboard: arrows walk the learning order, K toggles known, 1 to 4 set a level, O opens the doc, Enter opens the step's own page.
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
    catch { toast('Could not copy. The link is in the address bar.'); router.replace(url.pathname + url.search); }
  };

  return (
    <div className="grid flex-1 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_400px]">
      <Calibration />
      <section aria-labelledby="path-title" className="relative flex min-h-[86dvh] flex-col overflow-clip bg-paper-2 lg:min-h-0">
        {shared && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 border-b border-target/30 bg-target-soft px-5 py-2.5 text-[0.9375rem] sm:px-6">
            <span>You are viewing someone else’s progress. Nothing here changes yours.</span>
            <Button variant="outline" size="sm" onClick={() => setShared(null)}>Show my progress</Button>
          </div>
        )}
        <header className="border-b border-rule bg-paper px-5 pt-4 pb-5 sm:px-6">
          {tech && (
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-3">
                <li><Link href={techHref(tech.id)} className="rounded-sm transition-colors hover:text-ink">{tech.name}</Link></li>
                {skill && (
                  <li className="flex items-center gap-1">
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                    <Link href={skillHref(skill.id)} className="rounded-sm transition-colors hover:text-ink">{skill.name}</Link>
                  </li>
                )}
              </ol>
            </nav>
          )}
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <h1 id="path-title" className="text-h1">{targetNode.name}</h1>
              <p className="num mt-1.5 text-[0.9375rem] text-ink-2" aria-live="polite">
                {stage === 'foundation' && 'Nothing to learn first. A good place to start.'}
                {stage === 'climbing' && start && <>You know {knownCount} of the {plural(before.length, 'concept')} it builds on. Next: <span className="font-medium text-learn-ink">{nameOf(start.id)}</span>.</>}
                {stage === 'ready' && `You know ${before.length === 1 ? 'the one concept' : `all ${before.length} concepts`} it builds on. Read it next.`}
                {stage === 'reached' && (builtOn.length ? `You know it. ${builtOn.length === 1 ? 'One concept on the map builds' : `${builtOn.length} concepts on the map build`} on it.` : 'You know it. Nothing on the map builds on it yet.')}
                {stage === 'shared' && `They know ${knownCount} of the ${plural(before.length, 'concept')} it builds on.`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Segmented
                label="View"
                value={activeView}
                onChange={v => setView(v)}
                options={[
                  { value: 'map', label: <><Workflow aria-hidden="true" />Map</> },
                  { value: 'route', label: <><ListOrdered aria-hidden="true" />List</> },
                ]}
              />
              {!shared && (
                <Button variant="outline" size="sm" onClick={share} aria-label="Copy a link to your progress on this page" className="h-9">
                  <Link2 aria-hidden="true" />
                  Share
                </Button>
              )}
            </div>
          </div>

          {before.length > 0 && (
            <div className="mt-4 flex max-w-md gap-0.5" aria-hidden="true">
              {before.map(s => {
                const l = levels[s.id] ?? 0;
                return <span key={s.id} className={cn('h-1 flex-1 rounded-full transition-colors duration-[var(--dur-short)]', s.state === 'known' ? 'bg-known' : l === 1 ? 'bg-known/40' : 'bg-rule-2')} />;
              })}
            </div>
          )}

          {/* The page's one primary action: the next step, never the doc you are not ready for. */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {next?.doc && (
              <Button size="lg" onClick={() => (readable(next.id) ? router.push(readHref(next.id, target)) : openDoc(next.id, next.doc!))}>
                {readable(next.id) ? <BookOpen aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}
                {nextLevel === 1 ? `Continue with ${next.name}` : `Start with ${next.name}`}
              </Button>
            )}
            {stage === 'reached' && (nextUp ? (
              <Link href={hrefOf(nextUp)} className={buttonVariants({ size: 'lg' })}>Next: {nameOf(nextUp)}</Link>
            ) : (
              <Link href={goalOfTarget ? goalHref(goalOfTarget) : '/goals'} className={buttonVariants({ size: 'lg' })}>{goalOfTarget ? `Back to ${nameOf(goalOfTarget)}` : 'Choose a goal'}</Link>
            ))}
            {(stage === 'ready' || stage === 'foundation') && targetNode.doc && (
              <Button size="lg" onClick={() => openDoc(target, targetNode.doc!)}>
                <ArrowUpRight aria-hidden="true" />
                Read about {targetNode.name}
              </Button>
            )}
            {next?.doc && nextLevel !== 1 && (
              <span className="max-w-[52ch] text-sm text-ink-3">
                {readable(next.id) ? 'Opens the official docs here, with what comes first beside them.' : `Opens ${shortUrl(next.doc).split('/')[0]}. When you come back, we ask how it went.`}
              </span>
            )}
            {next && nextLevel === 1 && checkQuestion(next.id) && (
              <span className="max-w-[60ch] text-sm text-ink-2"><span className="font-medium text-ink">Check yourself: </span>{checkQuestion(next.id)}</span>
            )}
            {(stage === 'ready' || stage === 'foundation') && builtOn.length > 0 && (
              <span className="flex flex-wrap items-center gap-2 text-sm text-ink-3">
                Then
                {builtOn.map(id => (
                  <Link key={id} href={hrefOf(id)} className="inline-flex h-7 items-center rounded-md border border-rule-2 bg-paper px-2 font-medium text-ink transition-colors hover:border-ink-3 hover:bg-paper-2">{nameOf(id)}</Link>
                ))}
              </span>
            )}
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'map' ? (
              <motion.div key="map" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                <PathGraph target={target} steps={steps} startId={start?.id} selected={selected} onSelect={setSelected} onOpen={id => router.push(hrefOf(id))} />
                <ul aria-label="Legend" className="absolute right-4 bottom-4 z-10 hidden flex-wrap gap-x-4 gap-y-1 rounded-md border border-rule bg-paper px-3 py-2 text-[0.8125rem] text-ink-3 sm:flex">
                  <li className="flex items-center gap-1.5"><StateGlyph state="known" className="size-3.5" />Known</li>
                  <li className="flex items-center gap-1.5"><StateGlyph state="missing" className="size-3.5" />To learn</li>
                  <li className="flex items-center gap-1.5"><StateGlyph state="target" className="size-3.5" />{targetNode.name}</li>
                  <li className="flex items-center gap-1.5"><span className="w-4 border-t-[1.5px] border-dashed border-ink-3" />Not yet checked</li>
                </ul>
              </motion.div>
            ) : activeView === 'route' ? (
              <motion.div key="route" className="lg:absolute lg:inset-0 lg:overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                <RouteView target={target} steps={steps} startId={start?.id} levels={shared ? {} : levels} knownAll={knownAll} selected={selected} onSelect={setSelected} readOnly={!!shared} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </section>
      <aside aria-label="Concept details" className="border-t border-rule bg-paper lg:min-h-0 lg:overflow-y-auto lg:border-t-0 lg:border-l">
        <ConceptPanel id={selected} target={target} steps={steps} levels={shared ? {} : levels} knownAll={knownAll} onSelect={setSelected} readOnly={!!shared} />
      </aside>
    </div>
  );
}
