import type { Metadata } from 'next';
import Link from 'next/link';
import { edgesTo, goalHref, goals, listOf, node, plural } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Goals',
  description: 'Pick what you want to be able to build. Each goal is a set of skills, grounded in the official docs of your stack.',
};

export default function GoalsPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <h1 className="text-h1">Goals</h1>
      <p className="mt-3 max-w-[56ch] text-lead text-ink-2">
        Pick what you want to be able to build. Each goal is a set of skills, with every concept linked to the official docs of your stack.
      </p>
      <ul className="mt-10 overflow-clip rounded-xl border border-rule bg-paper">
        {goals.map(g => {
          const skillIds = edgesTo(g.id, 'part_of').map(e => e.from).filter(id => node(id)?.type === 'skill');
          return (
            <li key={g.id} className="border-b border-rule last:border-b-0">
              <Link href={goalHref(g.id)} className="group grid gap-1.5 px-5 py-5 transition-colors hover:bg-paper-2 active:bg-paper-3 sm:px-6">
                <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="text-[1.375rem] leading-tight font-medium tracking-[-0.02em] group-hover:underline group-hover:decoration-target group-hover:underline-offset-4">{g.name}</span>
                  <span className="text-sm text-ink-3">{plural(skillIds.length, 'skill')}</span>
                </span>
                <span className="max-w-[70ch] text-[0.9375rem] text-ink-2">{g.summary}</span>
                <span className="text-sm text-ink-3">{listOf(skillIds.map(id => node(id)?.name ?? id))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
