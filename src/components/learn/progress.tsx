'use client';
// Small pieces of remembered progress, shown wherever a returning learner would look for them.
import Link from 'next/link';
import { useMemo } from 'react';
import { graph, hrefOf, nameOf, node, techOf } from '@/lib/data';
import { path } from '@/lib/graph';
import { LEVELS, type Level } from '@/lib/learn';
import { useKnown, useLevels, useRecent } from '@/lib/known';
import { cn } from '@/lib/utils';

export function usePathProgress(id: string) {
  const known = useKnown();
  return useMemo(() => {
    const steps = path(graph, id, known).filter(s => s.state !== 'target');
    const next = steps.find(s => s.ready && s.state === 'missing');
    return { total: steps.length, known: steps.filter(s => s.state === 'known').length, next: next?.id };
  }, [id, known]);
}

/** The hero's secondary action: a fixed example on a first visit, your last concept when you come back. */
export function ContinueLink({ fallbackId, fallbackLabel, className }: { fallbackId: string; fallbackLabel: string; className?: string }) {
  const recent = useRecent();
  const last = recent[0]?.id && node(recent[0].id) ? recent[0].id : null;
  if (!last) return <Link href={hrefOf(fallbackId)} className={className}>{fallbackLabel}</Link>;
  return <Link href={hrefOf(last)} className={className}>Pick up where you left off: {nameOf(last)} ({techOf(last)?.name})</Link>;
}

/** "Continue learning": the last few concepts you looked at, with where you stand on each. */
export function YourPaths() {
  const recent = useRecent().filter(r => node(r.id)).slice(0, 4);
  if (!recent.length) return null;
  return (
    <section aria-labelledby="your-paths">
      <h2 id="your-paths" className="text-h3">Continue learning</h2>
      <ul className="mt-3 grid overflow-clip rounded-xl border border-rule bg-paper sm:grid-cols-2">
        {recent.map(r => <PathRow key={r.id} id={r.id} />)}
      </ul>
    </section>
  );
}

function PathRow({ id }: { id: string }) {
  const p = usePathProgress(id);
  return (
    <li className="border-b border-rule last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <Link href={hrefOf(id)} className="group flex min-h-14 items-center gap-4 px-4 transition-colors hover:bg-paper-2 active:bg-paper-3">
        <span className="flex items-baseline gap-2"><span className="font-medium group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{nameOf(id)}</span><span className="text-sm text-ink-3">{techOf(id)?.name}</span></span>
        <span className="num ml-auto text-right text-sm text-ink-3">
          {p.total === 0 ? 'Nothing to learn first' : p.next ? `${p.known} of ${p.total} known, next ${nameOf(p.next)}` : 'Ready to read'}
        </span>
      </Link>
    </li>
  );
}

/** Your level on a concept, as words, for tables. Empty until you have said something. */
export function YourLevel({ id, className }: { id: string; className?: string }) {
  const l = useLevels()[id] as Level | undefined;
  if (!l) return null;
  return <span className={cn('text-sm', l >= 2 ? 'text-known-ink' : 'text-ink-3', className)}>{LEVELS[l].label}</span>;
}
