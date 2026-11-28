import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { GoalBoard, type GoalSection } from '@/components/learn/goal-board';
import { edgesTo, graph, node, plural } from '@/lib/data';

type Params = { goal: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return graph.nodes.filter(n => n.type === 'goal').map(n => ({ goal: n.id.split('/')[1] }));
}

function sectionsOf(goalId: string): GoalSection[] {
  return edgesTo(goalId, 'part_of')
    .filter(e => node(e.from)?.type === 'skill')
    .map(e => ({ skill: e.from, concepts: edgesTo(e.from, 'implements').map(i => i.from) }))
    .filter(s => s.concepts.length);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { goal } = await params;
  const g = node(`goal/${goal}`);
  if (!g) return {};
  return { title: `${g.name}: the map`, description: `${g.summary} Every concept it needs, in learning order, each linked to the official docs.` };
}

export default async function GoalPage({ params }: { params: Promise<Params> }) {
  const { goal } = await params;
  const g = node(`goal/${goal}`);
  if (!g || g.type !== 'goal') notFound();
  const sections = sectionsOf(g.id);
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="max-w-[14ch] text-(length:--text-section) leading-(--text-section--line-height)">{g.name}</h1>
        <p className="max-w-[44ch] text-lead text-ink-2">
          {g.summary} {plural(sections.length, 'universal skill')}, grounded in the docs of each technology that implements them.
        </p>
      </div>
      <Suspense fallback={<div className="mt-10 h-56 animate-pulse rounded-xl bg-paper-2" aria-busy="true" />}>
        <GoalBoard sections={sections} />
      </Suspense>
    </div>
  );
}
