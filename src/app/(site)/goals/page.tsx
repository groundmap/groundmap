import type { Metadata } from 'next';
import Link from 'next/link';
import { edgesTo, goalHref, goals, node, plural } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Goals',
  description: 'Pick what you want to be able to build. Each goal is a set of universal skills, grounded in the official docs of your stack.',
};

export default function GoalsPage() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-(length:--text-section) leading-(--text-section--line-height)">Goals</h1>
      <p className="mt-4 max-w-[48ch] text-lead text-ink-2">
        Pick what you want to be able to build. Each goal is a set of universal skills, grounded in the docs of your stack.
      </p>
      <ul className="mt-12 border-t border-rule">
        {goals.map(g => {
          const skillIds = edgesTo(g.id, 'part_of').map(e => e.from).filter(id => node(id)?.type === 'skill');
          return (
            <li key={g.id} className="border-b border-rule">
              <Link href={goalHref(g.id)} className="group grid gap-1 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8">
                <span className="font-display text-[1.75rem] leading-tight font-semibold group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">{g.name}</span>
                <span className="text-[0.9375rem] text-ink-3">{plural(skillIds.length, 'universal skill')}: {skillIds.map(id => node(id)?.name).join(', ')}</span>
                <span className="text-[0.9375rem] text-ink-2 sm:col-span-2">{g.summary}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
