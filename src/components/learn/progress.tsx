'use client';
// Small pieces of remembered progress, shown wherever a returning learner would look for them.
import Link from 'next/link';
import { useMemo } from 'react';
import { graph, hrefOf, nameOf, node } from '@/lib/data';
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

/** The hero's secondary action: a fixed example for a first visit, your last path when you come back. */
export function ContinueLink({ fallbackId, fallbackLabel }: { fallbackId: string; fallbackLabel: string }) {
  const recent = useRecent();
  const last = recent[0]?.id && node(recent[0].id) ? recent[0].id : null;
  const p = usePathProgress(last ?? fallbackId);
  const cls = 'text-[0.9375rem] font-medium text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal';
  if (!last) return <Link href={hrefOf(fallbackId)} className={cls}>{fallbackLabel}</Link>;
  return (
    <Link href={hrefOf(last)} className={cls}>
      Continue {nameOf(last)}, {p.known} of {p.total} known
    </Link>
  );
}

/** "Your paths": the last few summits you looked at, with where you stand on each. */
export function YourPaths() {
  const recent = useRecent().filter(r => node(r.id)).slice(0, 4);
  if (!recent.length) return null;
  return (
    <section aria-labelledby="your-paths" className="rounded-xl border border-rule bg-paper p-5 sm:p-6">
      <h2 id="your-paths" className="font-sans text-sm font-medium tracking-normal text-ink-3">Your paths</h2>
      <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2">
        {recent.map(r => <PathRow key={r.id} id={r.id} />)}
      </ul>
    </section>
  );
}

function PathRow({ id }: { id: string }) {
  const p = usePathProgress(id);
  return (
    <li className="border-b border-rule last:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <Link href={hrefOf(id)} className="group flex min-h-14 items-center gap-4">
        <span className="font-display text-[1.25rem] font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{nameOf(id)}</span>
        <span className="num ml-auto text-sm text-ink-3">
          {p.total === 0 ? 'Starting point' : p.next ? `${p.known} of ${p.total}, next ${nameOf(p.next)}` : 'Ready'}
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
